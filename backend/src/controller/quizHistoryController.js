const db = require("../config/db");

const getAssessmentHistory = async (req, res) => {
    try {
        const studentId = req.student?.student_id;

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Student authentication required."
            });
        }

        const sql = `
            SELECT
                qa.attempt_id,
                qa.started_at,
                qa.submitted_at,
                qa.status,
                qr.result_id,
                qr.total_score,
                qr.percentage,
                qr.correct_answers,
                qr.incorrect_answers,
                qr.category_scores
            FROM quiz_attempts qa
            INNER JOIN quiz_results qr
                ON qa.attempt_id = qr.attempt_id
            WHERE qa.student_id = $1
            AND qa.status IN ('Completed', 'Timed Out')
            ORDER BY qa.submitted_at DESC,
                     qa.attempt_id DESC
        `;

        const result = await db.query(sql, [studentId]);

        return res.status(200).json({
            success: true,
            total_attempts: result.rows.length,
            attempts: result.rows
        });

    } catch (error) {
        console.error("Assessment history error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve assessment history."
        });
    }
};

module.exports = {
    getAssessmentHistory
};