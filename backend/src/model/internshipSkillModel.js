
const db = require("../config/db");

// Check whether an internship exists
const internshipExists = async (internshipId) => {
    const result = await db.query(
        "SELECT internship_id FROM internships WHERE internship_id = $1",
        [internshipId]
    );

    return result.rowCount > 0;
};

// Check whether a skill exists
const skillExists = async (skillId) => {
    const result = await db.query(
        "SELECT skill_id FROM skills WHERE skill_id = $1",
        [skillId]
    );

    return result.rowCount > 0;
};

// Get all skill requirements for an internship
const getInternshipSkills = async (internshipId) => {
    const result = await db.query(
        `SELECT
            isk.internship_skill_id,
            isk.internship_id,
            isk.skill_id,
            s.skill_name,
            s.category,
            s.description,
            isk.required_proficiency,
            isk.importance_weight,
            isk.created_at
        FROM internship_skills isk
        INNER JOIN skills s
            ON isk.skill_id = s.skill_id
        WHERE isk.internship_id = $1
        ORDER BY isk.importance_weight DESC, s.skill_name ASC`,
        [internshipId]
    );

    return result.rows;
};

// Add a skill requirement to an internship
const addInternshipSkill = async (
    internshipId,
    skillId,
    requiredProficiency,
    importanceWeight
) => {
    const result = await db.query(
        `INSERT INTO internship_skills (
            internship_id,
            skill_id,
            required_proficiency,
            importance_weight
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [
            internshipId,
            skillId,
            requiredProficiency,
            importanceWeight
        ]
    );

    return result.rows[0];
};

// Update an existing internship skill requirement
const updateInternshipSkill = async (
    internshipId,
    skillId,
    requiredProficiency,
    importanceWeight
) => {
    const result = await db.query(
        `UPDATE internship_skills
        SET
            required_proficiency = $3,
            importance_weight = $4
        WHERE internship_id = $1
            AND skill_id = $2
        RETURNING *`,
        [
            internshipId,
            skillId,
            requiredProficiency,
            importanceWeight
        ]
    );

    return result.rows[0];
};

// Remove a skill requirement from an internship
const removeInternshipSkill = async (internshipId, skillId) => {
    const result = await db.query(
        `DELETE FROM internship_skills
        WHERE internship_id = $1
            AND skill_id = $2
        RETURNING *`,
        [internshipId, skillId]
    );

    return result.rows[0];
};

module.exports = {
    internshipExists,
    skillExists,
    getInternshipSkills,
    addInternshipSkill,
    updateInternshipSkill,
    removeInternshipSkill
};
