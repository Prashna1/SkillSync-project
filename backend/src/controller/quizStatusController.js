const db = require("../config/db");

const TIME_LIMIT_SECONDS = 25 * 60;

const getAssessmentStatus = async (req, res) => {
    try {
        const studentId = req.student?.student_id;

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Student authentication required."
            });
        }

        const result = await db.query(
            `
            SELECT
                attempt_id,
                started_at,
                status,
                GREATEST(
                    0,
                    $2::integer - FLOOR(
                        EXTRACT(
                            EPOCH FROM (
                                LOCALTIMESTAMP - started_at
                            )
                        )
                    )
                ) AS remaining_seconds
            FROM quiz_attempts
            WHERE student_id = $1
            AND status = 'In Progress'
            ORDER BY started_at DESC, attempt_id DESC
            LIMIT 1
            `,
            [studentId, TIME_LIMIT_SECONDS]
        );

        if (result.rows.length === 0) {
            return res.status(200).json({
                success: true,
                has_active_attempt: false,
                attempt: null
            });
        }

        const attempt = result.rows[0];

        const remainingSeconds = Number(
            attempt.remaining_seconds
        );

        return res.status(200).json({
            success: true,
            has_active_attempt: true,

            attempt: {
                attempt_id: attempt.attempt_id,
                started_at: attempt.started_at,
                status: attempt.status,
                remaining_seconds: remainingSeconds,
                expired: remainingSeconds === 0
            }
        });

    } catch (error) {
        console.error(
            "Assessment status error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve assessment status."
        });
    }
};

module.exports = {
    getAssessmentStatus
};