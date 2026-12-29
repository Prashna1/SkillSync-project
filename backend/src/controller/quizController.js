
const quizModel = require("../model/quizModel");

const TOTAL_QUESTIONS = 20;

// TEMPORARY: 1 minute for automatic submission testing.
// Restore to 25 * 60 after testing.
const TIME_LIMIT_SECONDS = 25 * 60;

const SUBMISSION_GRACE_SECONDS = 30;
const AUTO_SUBMISSION_TOLERANCE_SECONDS = 2;


// GET assessment questions
const getQuestions = (req, res) => {
    quizModel.getAllQuestions((err, questions) => {
        if (err) {
            console.error("Get quiz questions error:", err);

            return res.status(500).json({
                success: false,
                message: "Failed to load assessment questions."
            });
        }

        if (!questions || questions.length !== TOTAL_QUESTIONS) {
            return res.status(500).json({
                success: false,
                message: "Assessment questions are not configured correctly."
            });
        }

        return res.status(200).json({
            success: true,
            questions
        });
    });
};


// START a new assessment attempt
const startAttempt = (req, res) => {
    const studentId = req.student?.student_id;

    if (!studentId) {
        return res.status(401).json({
            success: false,
            message: "Student authentication information is missing."
        });
    }

    quizModel.createAttempt(studentId, (err, result) => {
        if (err) {
            console.error("Start assessment error:", err);

            return res.status(500).json({
                success: false,
                message: "Failed to start assessment."
            });
        }

        const startedAt = new Date(result.startedAt);

        if (!Number.isFinite(startedAt.getTime())) {
            return res.status(500).json({
                success: false,
                message: "Invalid assessment start time."
            });
        }

        const elapsedSeconds = Math.max(
            0,
            Math.floor(
                (Date.now() - startedAt.getTime()) / 1000
            )
        );

        const remainingSeconds = Math.max(
            0,
            TIME_LIMIT_SECONDS - elapsedSeconds
        );

        return res.status(result.resumed ? 200 : 201).json({
            success: true,
            message: result.resumed
                ? "Existing assessment resumed successfully."
                : "Assessment started successfully.",
            attempt_id: result.insertId,
            started_at: result.startedAt,
            resumed: result.resumed,
            time_limit_seconds: TIME_LIMIT_SECONDS,
            remaining_seconds: remainingSeconds,
            expired: remainingSeconds === 0
        });
    });
};


// SUBMIT assessment answers
const submitAttempt = (req, res) => {
    const studentId = req.student?.student_id;
    const { attempt_id, answers, automatic = false } = req.body;

    if (!studentId) {
        return res.status(401).json({
            success: false,
            message: "Student authentication information is missing."
        });
    }

    if (typeof automatic !== "boolean") {
        return res.status(400).json({
            success: false,
            message: "Invalid submission type."
        });
    }

    if (
        !attempt_id ||
        !Number.isInteger(Number(attempt_id)) ||
        Number(attempt_id) <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "A valid attempt ID is required."
        });
    }

    if (!Array.isArray(answers) || answers.length !== TOTAL_QUESTIONS) {
        return res.status(400).json({
            success: false,
            message: "Please submit all 20 questions, including unanswered questions."
        });
    }

    const questionIds = answers.map(answer =>
        Number(answer.question_id)
    );

    if (
        questionIds.some(id => !Number.isInteger(id) || id <= 0) ||
        new Set(questionIds).size !== TOTAL_QUESTIONS
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid or duplicate question IDs."
        });
    }

    const normalizedAnswers = answers.map(answer => ({
        question_id: Number(answer.question_id),
        selected_answer:
            answer.selected_answer == null ||
            answer.selected_answer === ""
                ? null
                : String(answer.selected_answer).trim().toUpperCase()
    }));

    if (
        normalizedAnswers.some(answer =>
            answer.selected_answer !== null &&
            !["A", "B", "C", "D"].includes(answer.selected_answer)
        )
    ) {
        return res.status(400).json({
            success: false,
            message: "Answers must be A, B, C, D, or unanswered."
        });
    }

    quizModel.getAttemptById(
        Number(attempt_id),
        studentId,
        (attemptErr, attempts) => {
            if (attemptErr) {
                console.error("Get attempt error:", attemptErr);

                return res.status(500).json({
                    success: false,
                    message: "Failed to verify assessment attempt."
                });
            }

            if (!attempts || attempts.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Assessment attempt not found."
                });
            }

            const attempt = attempts[0];

            if (attempt.status !== "In Progress") {
                return res.status(400).json({
                    success: false,
                    message: "This assessment has already been submitted."
                });
            }

            const startedAt = new Date(attempt.started_at);

            const elapsedSeconds =
                (Date.now() - startedAt.getTime()) / 1000;

            if (
                !Number.isFinite(elapsedSeconds) ||
                elapsedSeconds < 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid assessment timing."
                });
            }

            // Automatic submission is only accepted when time expires.
            if (
                automatic &&
                elapsedSeconds <
                    TIME_LIMIT_SECONDS - AUTO_SUBMISSION_TOLERANCE_SECONDS
            ) {
                return res.status(400).json({
                    success: false,
                    message: "The assessment time has not expired yet."
                });
            }

            // Manual submission has a short network grace period.
            if (
                !automatic &&
                elapsedSeconds >
                    TIME_LIMIT_SECONDS + SUBMISSION_GRACE_SECONDS
            ) {
                return res.status(400).json({
                    success: false,
                    message: "The assessment time has expired. Automatic submission is required."
                });
            }

            const finalStatus = automatic
                ? "Timed Out"
                : "Completed";

            quizModel.getCorrectAnswers(
                questionIds,
                (answerErr, correctAnswers) => {
                    if (answerErr) {
                        console.error(
                            "Get correct answers error:",
                            answerErr
                        );

                        return res.status(500).json({
                            success: false,
                            message: "Failed to calculate assessment results."
                        });
                    }

                    if (
                        !correctAnswers ||
                        correctAnswers.length !== TOTAL_QUESTIONS
                    ) {
                        return res.status(400).json({
                            success: false,
                            message: "Assessment questions do not match."
                        });
                    }

                    const correctAnswerMap = new Map(
                        correctAnswers.map(question => [
                            Number(question.question_id),
                            question
                        ])
                    );

                    if (
                        normalizedAnswers.some(answer =>
                            !correctAnswerMap.has(answer.question_id)
                        )
                    ) {
                        return res.status(400).json({
                            success: false,
                            message: "Invalid assessment question submitted."
                        });
                    }

                    let correctCount = 0;
                    const categoryScores = {};

                    const savedAnswers = normalizedAnswers.map(answer => {
                        const question = correctAnswerMap.get(
                            answer.question_id
                        );

                        const correctAnswer = String(
                            question.correct_answer
                        ).trim().toUpperCase();

                        const isCorrect =
                            answer.selected_answer !== null &&
                            answer.selected_answer === correctAnswer;

                        if (!categoryScores[question.category]) {
                            categoryScores[question.category] = {
                                correct: 0,
                                total: 0,
                                percentage: 0
                            };
                        }

                        categoryScores[question.category].total++;

                        if (isCorrect) {
                            correctCount++;
                            categoryScores[question.category].correct++;
                        }

                        return {
                            question_id: answer.question_id,
                            selected_answer: answer.selected_answer,
                            is_correct: isCorrect
                        };
                    });

                    Object.values(categoryScores).forEach(category => {
                        category.percentage = Number(
                            (
                                (category.correct / category.total) * 100
                            ).toFixed(2)
                        );
                    });

                    const percentage = Number(
                        (
                            (correctCount / TOTAL_QUESTIONS) * 100
                        ).toFixed(2)
                    );

                    const resultData = {
                        totalScore: correctCount,
                        percentage,
                        correctAnswers: correctCount,
                        incorrectAnswers: TOTAL_QUESTIONS - correctCount,
                        categoryScores,
                        status: finalStatus
                    };

                    quizModel.completeAttempt(
                        Number(attempt_id),
                        savedAnswers,
                        resultData,
                        saveErr => {
                            if (saveErr) {
                                console.error(
                                    "Save assessment result error:",
                                    saveErr
                                );

                                return res.status(500).json({
                                    success: false,
                                    message: "Failed to save assessment result."
                                });
                            }

                            const review = normalizedAnswers.map(answer => {
                                const question = correctAnswerMap.get(
                                    answer.question_id
                                );

                                const correctAnswer = String(
                                    question.correct_answer
                                ).trim().toUpperCase();

                                return {
                                    question_id: question.question_id,
                                    category: question.category,
                                    difficulty: question.difficulty,
                                    question: question.question_text,
                                    options: [
                                        question.option_a,
                                        question.option_b,
                                        question.option_c,
                                        question.option_d
                                    ],
                                    selected_answer: answer.selected_answer,
                                    correct_answer: correctAnswer,
                                    is_correct:
                                        answer.selected_answer !== null &&
                                        answer.selected_answer === correctAnswer,
                                    explanation: question.explanation
                                };
                            });

                            return res.status(200).json({
                                success: true,
                                message: automatic
                                    ? "Time expired. Your assessment was submitted automatically."
                                    : "Assessment submitted successfully.",
                                attempt_id: Number(attempt_id),
                                status: finalStatus,
                                result: {
                                    total_score: resultData.totalScore,
                                    percentage: resultData.percentage,
                                    correct_answers: resultData.correctAnswers,
                                    incorrect_answers: resultData.incorrectAnswers,
                                    category_scores: resultData.categoryScores
                                },
                                review
                            });
                        }
                    );
                }
            );
        }
    );
};


// GET a student's submitted assessment result
const getAttemptResult = (req, res) => {
    const studentId = req.student?.student_id;
    const attemptId = Number(req.params.attemptId);

    if (!studentId) {
        return res.status(401).json({
            success: false,
            message: "Student authentication information is missing."
        });
    }

    if (!Number.isInteger(attemptId) || attemptId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid assessment attempt ID."
        });
    }

    quizModel.getAttemptById(
        attemptId,
        studentId,
        (attemptErr, attempts) => {
            if (attemptErr) {
                console.error(
                    "Verify result ownership error:",
                    attemptErr
                );

                return res.status(500).json({
                    success: false,
                    message: "Failed to verify assessment attempt."
                });
            }

            if (!attempts || attempts.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Assessment attempt not found."
                });
            }

            const attemptStatus = attempts[0].status;

            if (
                !["Completed", "Timed Out"].includes(attemptStatus)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "This assessment has not been submitted yet."
                });
            }

            quizModel.getResultByAttemptId(
                attemptId,
                (resultErr, results) => {
                    if (resultErr) {
                        console.error(
                            "Get assessment result error:",
                            resultErr
                        );

                        return res.status(500).json({
                            success: false,
                            message: "Failed to retrieve assessment result."
                        });
                    }

                    if (!results || results.length === 0) {
                        return res.status(404).json({
                            success: false,
                            message: "Assessment result not found."
                        });
                    }

                    quizModel.getAnswerReview(
                        attemptId,
                        (reviewErr, review) => {
                            if (reviewErr) {
                                console.error(
                                    "Get answer review error:",
                                    reviewErr
                                );

                                return res.status(500).json({
                                    success: false,
                                    message: "Failed to retrieve answer review."
                                });
                            }

                            return res.status(200).json({
                                success: true,
                                status: attemptStatus,
                                result: results[0],
                                review
                            });
                        }
                    );
                }
            );
        }
    );
};


module.exports = {
    getQuestions,
    startAttempt,
    submitAttempt,
    getAttemptResult
};



