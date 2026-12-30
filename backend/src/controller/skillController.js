const skillModel = require("../model/skillModel");

// Get all skills
const getAllSkills = async (req, res) => {
    try {
        const skills = await skillModel.getAllSkills();

        return res.status(200).json({
            success: true,
            total_skills: skills.length,
            skills
        });

    } catch (error) {
        console.error("Get skills error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve skills."
        });
    }
};

// Get a single skill
const getSkillById = async (req, res) => {
    try {
        const skillId = Number(req.params.id);

        if (
            !Number.isSafeInteger(skillId) ||
            skillId <= 0 ||
            skillId > 2147483647
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid skill ID."
            });
        }

        const skill = await skillModel.getSkillById(skillId);

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Skill not found."
            });
        }

        return res.status(200).json({
            success: true,
            skill
        });

    } catch (error) {
        console.error("Get skill error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve skill."
        });
    }
};

// Create a new skill
const createSkill = async (req, res) => {
    try {
        const {
            skill_name,
            category,
            description
        } = req.body || {};

        if (
            typeof skill_name !== "string" ||
            typeof category !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Skill name and category are required."
            });
        }

        const skillName = skill_name.trim();
        const skillCategory = category.trim();

        if (
            skillName.length < 2 ||
            skillName.length > 100 ||
            skillCategory.length < 2 ||
            skillCategory.length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Skill name and category must contain 2 to 100 characters."
            });
        }

        if (
            description !== undefined &&
            description !== null &&
            typeof description !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Description must be a string."
            });
        }

        const skillDescription =
            typeof description === "string"
                ? description.trim()
                : null;

        const skill = await skillModel.createSkill(
            skillName,
            skillCategory,
            skillDescription
        );

        return res.status(201).json({
            success: true,
            message: "Skill created successfully.",
            skill
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "This skill already exists."
            });
        }

        console.error("Create skill error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create skill."
        });
    }
};

module.exports = {
    getAllSkills,
    getSkillById,
    createSkill
};