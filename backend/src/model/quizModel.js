const db = require("../config/db");

// Get all assessment questions.
const getAllQuestions = (callback) => {
    const sql = `
        SELECT
            question_id,
            category,
            question_text,
            option_a,
            option_b,
            option_c,
            option_d,
            difficulty
        FROM quiz_questions
        ORDER BY question_id ASC
    `;

    db.query(sql, (err, result) => {
        if (err) return callback(err);

        callback(null, result.rows);
    });
};


// Create or reuse an unfinished assessment attempt.
const createAttempt = async (studentId, callback) => {
    let client;
    let attempt;
    let failure;

    try {
        client = await db.connect();

        await client.query("BEGIN");

        // Lock the student record to prevent duplicate attempts.
        const studentResult = await client.query(
            `
            SELECT student_id
            FROM student_details
            WHERE student_id = $1
            FOR UPDATE
            `,
            [studentId]
        );

        if (studentResult.rowCount !== 1) {
            throw new Error("Student not found.");
        }

        // Check for an existing unfinished assessment.
        const existingResult = await client.query(
            `
            SELECT
                attempt_id,
                started_at
            FROM quiz_attempts
            WHERE student_id = $1
            AND status = 'In Progress'
            ORDER BY started_at DESC, attempt_id DESC
            LIMIT 1
            `,
            [studentId]
        );

        if (existingResult.rows.length > 0) {
            const existing = existingResult.rows[0];

            attempt = {
                insertId: existing.attempt_id,
                startedAt: existing.started_at,
                resumed: true
            };

        } else {

            // Create a new attempt only if none exists.
            const newResult = await client.query(
                `
                INSERT INTO quiz_attempts (
                    student_id,
                    started_at,
                    status
                )
                VALUES (
                    $1,
                    CURRENT_TIMESTAMP,
                    'In Progress'
                )
                RETURNING attempt_id, started_at
                `,
                [studentId]
            );

            const created = newResult.rows[0];

            attempt = {
                insertId: created.attempt_id,
                startedAt: created.started_at,
                resumed: false
            };
        }

        await client.query("COMMIT");

    } catch (err) {
        failure = err;

        if (client) {
            try {
                await client.query("ROLLBACK");

            } catch (rollbackError) {
                console.error(
                    "Attempt rollback failed:",
                    rollbackError.message
                );
            }
        }

    } finally {
        if (client) {
            client.release();
        }
    }

    if (failure) {
        return callback(failure);
    }

    return callback(null, attempt);
};


// Get an assessment attempt and verify student ownership.
const getAttemptById = (
    attemptId,
    studentId,
    callback
) => {
    const sql = `
        SELECT
            attempt_id,
            student_id,
            started_at,
            submitted_at,
            status
        FROM quiz_attempts
        WHERE attempt_id = $1
        AND student_id = $2
    `;

    db.query(
        sql,
        [attemptId, studentId],
        (err, result) => {
            if (err) return callback(err);

            callback(null, result.rows);
        }
    );
};


// Get correct answers for submitted questions.
const getCorrectAnswers = (questionIds, callback) => {
    const sql = `
        SELECT
            question_id,
            category,
            question_text,
            option_a,
            option_b,
            option_c,
            option_d,
            correct_answer,
            explanation,
            difficulty
        FROM quiz_questions
        WHERE question_id = ANY($1::int[])
        ORDER BY question_id ASC
    `;

    db.query(
        sql,
        [questionIds],
        (err, result) => {
            if (err) return callback(err);

            callback(null, result.rows);
        }
    );
};


// Complete an assessment and save its results.
const completeAttempt = async (
    attemptId,
    answers,
    resultData,
    callback
) => {
    let client;

    const finalStatus =
        resultData.status || "Completed";

    try {
        if (
            !["Completed", "Timed Out"].includes(finalStatus)
        ) {
            throw new Error("Invalid final assessment status.");
        }

        client = await db.connect();

        await client.query("BEGIN");

        // Lock the attempt to prevent duplicate submissions.
        const attemptResult = await client.query(
            `
            SELECT attempt_id
            FROM quiz_attempts
            WHERE attempt_id = $1
            AND status = 'In Progress'
            FOR UPDATE
            `,
            [attemptId]
        );

        if (attemptResult.rowCount !== 1) {
            throw new Error(
                "Assessment attempt is invalid or already submitted."
            );
        }

        // Save each submitted answer.
        const answerSql = `
            INSERT INTO quiz_answers (
                attempt_id,
                question_id,
                selected_answer,
                is_correct
            )
            VALUES ($1, $2, $3, $4)
        `;

        for (const answer of answers) {
            await client.query(answerSql, [
                attemptId,
                answer.question_id,
                answer.selected_answer,
                answer.is_correct
            ]);
        }

        // Save the calculated assessment result.
        const resultSql = `
            INSERT INTO quiz_results (
                attempt_id,
                total_score,
                percentage,
                correct_answers,
                incorrect_answers,
                category_scores
            )
            VALUES ($1, $2, $3, $4, $5, $6)
        `;

        await client.query(resultSql, [
            attemptId,
            resultData.totalScore,
            resultData.percentage,
            resultData.correctAnswers,
            resultData.incorrectAnswers,
            JSON.stringify(resultData.categoryScores)
        ]);

        // Update the assessment status.
        const updateSql = `
            UPDATE quiz_attempts
            SET
                status = $1,
                submitted_at = CURRENT_TIMESTAMP
            WHERE attempt_id = $2
            AND status = 'In Progress'
        `;

        const updateResult = await client.query(
            updateSql,
            [finalStatus, attemptId]
        );

        if (updateResult.rowCount !== 1) {
            throw new Error(
                "Quiz attempt status could not be updated."
            );
        }

        await client.query("COMMIT");

    } catch (err) {
        if (client) {
            try {
                await client.query("ROLLBACK");

            } catch (rollbackError) {
                console.error(
                    "Quiz transaction rollback failed:",
                    rollbackError.message
                );
            }
        }

        return callback(err);

    } finally {
        if (client) {
            client.release();
        }
    }

    return callback(null, {
        success: true,
        status: finalStatus,
        message:
            finalStatus === "Timed Out"
                ? "Quiz automatically submitted because time expired."
                : "Quiz completed successfully."
    });
};


// Get answer review for a submitted attempt.
const getAnswerReview = (attemptId, callback) => {
    const sql = `
        SELECT
            qa.question_id,
            q.category,
            q.question_text,
            q.option_a,
            q.option_b,
            q.option_c,
            q.option_d,
            qa.selected_answer,
            qa.is_correct,
            q.correct_answer,
            q.explanation,
            q.difficulty
        FROM quiz_answers qa
        INNER JOIN quiz_questions q
            ON qa.question_id = q.question_id
        WHERE qa.attempt_id = $1
        ORDER BY qa.question_id ASC
    `;

    db.query(
        sql,
        [attemptId],
        (err, result) => {
            if (err) return callback(err);

            callback(null, result.rows);
        }
    );
};


// Get the saved result of an attempt.
const getResultByAttemptId = (
    attemptId,
    callback
) => {
    const sql = `
        SELECT
            result_id,
            attempt_id,
            total_score,
            percentage,
            correct_answers,
            incorrect_answers,
            category_scores
        FROM quiz_results
        WHERE attempt_id = $1
    `;

    db.query(
        sql,
        [attemptId],
        (err, result) => {
            if (err) return callback(err);

            callback(null, result.rows);
        }
    );
};


module.exports = {
    getAllQuestions,
    createAttempt,
    getAttemptById,
    getCorrectAnswers,
    completeAttempt,
    getAnswerReview,
    getResultByAttemptId
};