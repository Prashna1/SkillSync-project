const db = require("../config/db");

// Retrieve the latest completed assessment
const getLatestAssessment = async (studentId) => {
    const result = await db.query(
        `
        SELECT
            qa.attempt_id,
            qa.submitted_at,
            qr.total_score,
            qr.percentage,
            qr.category_scores
        FROM quiz_attempts qa
        INNER JOIN quiz_results qr
            ON qa.attempt_id = qr.attempt_id
        WHERE qa.student_id = $1
            AND qa.status = 'Completed'
        ORDER BY qa.submitted_at DESC NULLS LAST,
                 qa.attempt_id DESC
        LIMIT 1
        `,
        [studentId]
    );

    return result.rows[0] || null;
};

// Retrieve assessment category mappings
const getAssessmentSkillMappings = async () => {
    const result = await db.query(`
        SELECT
            asm.assessment_category,
            s.skill_id,
            s.skill_name,
            s.category,
            s.description
        FROM assessment_skill_mapping asm
        INNER JOIN skills s
            ON asm.skill_id = s.skill_id
        ORDER BY s.skill_name ASC
    `);

    return result.rows;
};

// Generate assessed student skills
const getAssessedSkills = async (studentId) => {
    const assessment = await getLatestAssessment(studentId);

    if (!assessment) {
        return [];
    }

    const categoryScores =
        typeof assessment.category_scores === "string"
            ? JSON.parse(assessment.category_scores)
            : assessment.category_scores || {};

    const mappings = await getAssessmentSkillMappings();

    return mappings
        .filter((mapping) => {
            const score =
                categoryScores[mapping.assessment_category]?.percentage;

            return (
                score !== undefined &&
                score !== null &&
                Number.isFinite(Number(score)) &&
                Number(score) >= 0 &&
                Number(score) <= 100
            );
        })
        .map((mapping) => ({
            skill_id: mapping.skill_id,
            skill_name: mapping.skill_name,
            category: mapping.category,
            description: mapping.description,
            proficiency: Number(
                categoryScores[mapping.assessment_category].percentage
            ),
            source: "Assessment",
            assessment_category: mapping.assessment_category,
            attempt_id: assessment.attempt_id,
            assessed_at: assessment.submitted_at
        }));
};

// Retrieve self-reported student skills
const getSelfReportedSkills = async (studentId) => {
    const result = await db.query(
        `
        SELECT
            ss.student_skill_id,
            ss.student_id,
            ss.skill_id,
            s.skill_name,
            s.category,
            s.description,
            ss.proficiency,
            ss.created_at,
            ss.updated_at,
            'Self-reported' AS source
        FROM student_skills ss
        INNER JOIN skills s
            ON ss.skill_id = s.skill_id
        WHERE ss.student_id = $1
        ORDER BY s.skill_name ASC
        `,
        [studentId]
    );

    return result.rows;
};

// Check whether a skill exists
const skillExists = async (skillId) => {
    const result = await db.query(
        `
        SELECT skill_id
        FROM skills
        WHERE skill_id = $1
        `,
        [skillId]
    );

    return result.rowCount > 0;
};

// Add a self-reported skill
const addStudentSkill = async (
    studentId,
    skillId,
    proficiency
) => {
    const result = await db.query(
        `
        INSERT INTO student_skills (
            student_id,
            skill_id,
            proficiency
        )
        VALUES ($1, $2, $3)
        RETURNING *
        `,
        [studentId, skillId, proficiency]
    );

    return result.rows[0];
};

// Update self-reported skill proficiency
const updateStudentSkill = async (
    studentId,
    skillId,
    proficiency
) => {
    const result = await db.query(
        `
        UPDATE student_skills
        SET
            proficiency = $3,
            updated_at = CURRENT_TIMESTAMP
        WHERE student_id = $1
            AND skill_id = $2
        RETURNING *
        `,
        [studentId, skillId, proficiency]
    );

    return result.rows[0] || null;
};

// Remove a self-reported skill
const removeStudentSkill = async (studentId, skillId) => {
    const result = await db.query(
        `
        DELETE FROM student_skills
        WHERE student_id = $1
            AND skill_id = $2
        RETURNING *
        `,
        [studentId, skillId]
    );

    return result.rows[0] || null;
};

module.exports = {
    getLatestAssessment,
    getAssessmentSkillMappings,
    getAssessedSkills,
    getSelfReportedSkills,
    skillExists,
    addStudentSkill,
    updateStudentSkill,
    removeStudentSkill
};