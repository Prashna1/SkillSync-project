const db = require("../config/db");

// Retrieve all available skills
const getAllSkills = async () => {
    const result = await db.query(`
        SELECT
            skill_id,
            skill_name,
            category,
            description,
            created_at
        FROM skills
        ORDER BY category ASC, skill_name ASC
    `);

    return result.rows;
};

// Retrieve a skill by ID
const getSkillById = async (skillId) => {
    const result = await db.query(`
        SELECT *
        FROM skills
        WHERE skill_id = $1
    `, [skillId]);

    return result.rows[0];
};

// Create a new skill
const createSkill = async (skillName, category, description) => {
    const result = await db.query(`
        INSERT INTO skills (
            skill_name,
            category,
            description
        )
        VALUES ($1, $2, $3)
        RETURNING *
    `, [skillName, category, description]);

    return result.rows[0];
};

module.exports = {
    getAllSkills,
    getSkillById,
    createSkill
};