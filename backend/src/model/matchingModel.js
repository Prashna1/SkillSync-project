const db = require("../config/db");
const StudentSkill = require("./studentSkillModel");

// Retrieve active internships
const getActiveInternships = async () => {
    const result = await db.query(`
        SELECT
            internship_id,
            title,
            company_name,
            description,
            required_skills,
            location,
            internship_type,
            application_deadline,
            created_at
        FROM internships
        WHERE application_deadline IS NULL
            OR application_deadline >= CURRENT_DATE
        ORDER BY created_at DESC, internship_id DESC
    `);

    return result.rows;
};

// Retrieve a specific internship
const getInternshipById = async (internshipId) => {
    const result = await db.query(
        `
        SELECT
            internship_id,
            title,
            company_name,
            description,
            required_skills,
            location,
            internship_type,
            application_deadline,
            created_at
        FROM internships
        WHERE internship_id = $1
        `,
        [internshipId]
    );

    return result.rows[0] || null;
};

// Retrieve skill requirements for one internship
const getInternshipRequirements = async (internshipId) => {
    const result = await db.query(
        `
        SELECT
            isk.internship_skill_id,
            isk.internship_id,
            isk.skill_id,
            s.skill_name,
            s.category,
            s.description,
            isk.required_proficiency,
            isk.importance_weight
        FROM internship_skills isk
        INNER JOIN skills s
            ON isk.skill_id = s.skill_id
        WHERE isk.internship_id = $1
        ORDER BY
            isk.importance_weight DESC,
            s.skill_name ASC
        `,
        [internshipId]
    );

    return result.rows;
};

// Retrieve requirements for multiple internships
const getAllInternshipRequirements = async (internshipIds) => {
    if (!Array.isArray(internshipIds) || internshipIds.length === 0) {
        return [];
    }

    const result = await db.query(
        `
        SELECT
            isk.internship_skill_id,
            isk.internship_id,
            isk.skill_id,
            s.skill_name,
            s.category,
            s.description,
            isk.required_proficiency,
            isk.importance_weight
        FROM internship_skills isk
        INNER JOIN skills s
            ON isk.skill_id = s.skill_id
        WHERE isk.internship_id = ANY($1::integer[])
        ORDER BY
            isk.internship_id ASC,
            isk.importance_weight DESC,
            s.skill_name ASC
        `,
        [internshipIds]
    );

    return result.rows;
};

// Retrieve student proficiency profile
const getStudentProficiencyProfile = async (studentId) => {
    const [assessedSkills, selfReportedSkills] = await Promise.all([
        StudentSkill.getAssessedSkills(studentId),
        StudentSkill.getSelfReportedSkills(studentId)
    ]);

    const skillMap = new Map();

    // Add self-reported skills first
    selfReportedSkills.forEach((skill) => {
        skillMap.set(Number(skill.skill_id), {
            skill_id: Number(skill.skill_id),
            skill_name: skill.skill_name,
            category: skill.category,
            proficiency: Number(skill.proficiency),
            source: "Self-reported"
        });
    });

    // Assessment results take priority
    assessedSkills.forEach((skill) => {
        skillMap.set(Number(skill.skill_id), {
            skill_id: Number(skill.skill_id),
            skill_name: skill.skill_name,
            category: skill.category,
            proficiency: Number(skill.proficiency),
            source: "Assessment",
            attempt_id: skill.attempt_id,
            assessed_at: skill.assessed_at
        });
    });

    return {
        student_id: studentId,
        has_assessed_skills: assessedSkills.length > 0,
        total_assessed_skills: assessedSkills.length,
        total_self_reported_skills: selfReportedSkills.length,
        assessed_skills: assessedSkills,
        self_reported_skills: selfReportedSkills,
        combined_skills: Array.from(skillMap.values())
    };
};

module.exports = {
    getActiveInternships,
    getInternshipById,
    getInternshipRequirements,
    getAllInternshipRequirements,
    getStudentProficiencyProfile
};