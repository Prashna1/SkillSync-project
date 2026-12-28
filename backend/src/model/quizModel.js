
const db = require("../config/db");

// Get all quiz questions without exposing correct answers.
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


// Create a new quiz attempt.
const createAttempt = (studentId, callback) => {
    const sql = `
        INSERT INTO quiz_attempts (
            student_id,
            started_at,
            status
        )
        VALUES ($1, CURRENT_TIMESTAMP, 'In Progress')
        RETURNING attempt_id, started_at
    `;

    db.query(sql, [studentId], (err, result) => {
        if (err) return callback(err);

        callback(null, {
            insertId: result.rows[0].attempt_id,
            startedAt: result.rows[0].started_at
        });
    });
};


// Get an attempt belonging to a particular student.
const getAttemptById = (attemptId, studentId, callback) => {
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

    db.query(sql, [attemptId, studentId], (err, result) => {
        if (err) return callback(err);
        callback(null, result.rows);
    });
};


// Get correct answers for submitted question IDs.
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

    db.query(sql, [questionIds], (err, result) => {
        if (err) return callback(err);
        callback(null, result.rows);
    });
};


// Save answers, result, and final attempt status in one transaction.
const completeAttempt = async (
    attemptId,
    answers,
    resultData,
    callback
) => {
    let client;

    try {
        client = await db.connect();

        await client.query("BEGIN");

        // Only allow the two valid final statuses.
        const finalStatus =
            resultData.status === "Timed Out"
                ? "Timed Out"
                : "Completed";

        // Lock and verify the attempt before saving.
        const attemptCheck = await client.query(
            `
                SELECT attempt_id
                FROM quiz_attempts
                WHERE attempt_id = $1
                AND status = 'In Progress'
                FOR UPDATE
            `,
            [attemptId]
        );

        if (attemptCheck.rowCount !== 1) {
            throw new Error(
                "Quiz attempt could not be submitted. It may already be submitted."
            );
        }

        // Save each answer, including unanswered questions.
        for (const answer of answers) {
            const answerSql = `
                INSERT INTO quiz_answers (
                    attempt_id,
                    question_id,
                    selected_answer,
                    is_correct
                )
                VALUES ($1, $2, $3, $4)
            `;

            await client.query(answerSql, [
                attemptId,
                answer.question_id,
                answer.selected_answer,
                answer.is_correct
            ]);
        }

        // Save the final quiz result.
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

        // Save the correct final status.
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

        callback(null, {
            success: true,
            status: finalStatus,
            message:
                finalStatus === "Timed Out"
                    ? "Quiz automatically submitted because time expired."
                    : "Quiz completed successfully."
        });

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

        callback(err);

    } finally {
        if (client) {
            client.release();
        }
    }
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

    db.query(sql, [attemptId], (err, result) => {
        if (err) return callback(err);
        callback(null, result.rows);
    });
};


// Get the saved result of an attempt.
const getResultByAttemptId = (attemptId, callback) => {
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

    db.query(sql, [attemptId], (err, result) => {
        if (err) return callback(err);
        callback(null, result.rows);
    });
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
