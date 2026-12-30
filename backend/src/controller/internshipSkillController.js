
const internshipSkillModel = require("../model/internshipSkillModel");

// Validate database IDs
const isValidId = (id) => {
    return (
        Number.isSafeInteger(id) &&
        id > 0 &&
        id <= 2147483647
    );
};

// Validate proficiency and importance weight
const validateRequirements = (proficiency, weight) => {
    if (
        !Number.isInteger(proficiency) ||
        proficiency < 1 ||
        proficiency > 100
    ) {
        return "Required proficiency must be an integer between 1 and 100.";
    }

    if (
        !Number.isInteger(weight) ||
        weight < 1 ||
        weight > 5
    ) {
        return "Importance weight must be an integer between 1 and 5.";
    }

    return null;
};

// Get internship skill requirements
const getInternshipSkills = async (req, res) => {
    try {
        const internshipId = Number(req.params.internshipId);

        if (!isValidId(internshipId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid internship ID."
            });
        }

        const exists =
            await internshipSkillModel.internshipExists(internshipId);

        if (!exists) {
            return res.status(404).json({
                success: false,
                message: "Internship not found."
            });
        }

        const skills =
            await internshipSkillModel.getInternshipSkills(internshipId);

        return res.status(200).json({
            success: true,
            internship_id: internshipId,
            total_skills: skills.length,
            skills
        });

    } catch (error) {
        console.error("Get internship skills error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve internship skills."
        });
    }
};

// Add internship skill requirement
const addInternshipSkill = async (req, res) => {
    try {
        const internshipId = Number(req.params.internshipId);

        const {
            skill_id,
            required_proficiency,
            importance_weight
        } = req.body || {};

        if (
            !isValidId(internshipId) ||
            !isValidId(skill_id)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid internship or skill ID."
            });
        }

        const validationError = validateRequirements(
            required_proficiency,
            importance_weight
        );

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const internshipExists =
            await internshipSkillModel.internshipExists(internshipId);

        if (!internshipExists) {
            return res.status(404).json({
                success: false,
                message: "Internship not found."
            });
        }

        const skillExists =
            await internshipSkillModel.skillExists(skill_id);

        if (!skillExists) {
            return res.status(404).json({
                success: false,
                message: "Skill not found."
            });
        }

        const skill =
            await internshipSkillModel.addInternshipSkill(
                internshipId,
                skill_id,
                required_proficiency,
                importance_weight
            );

        return res.status(201).json({
            success: true,
            message: "Skill requirement added successfully.",
            skill
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "This skill is already assigned to the internship."
            });
        }

        if (error.code === "23503") {
            return res.status(404).json({
                success: false,
                message: "Internship or skill no longer exists."
            });
        }

        console.error("Add internship skill error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add skill requirement."
        });
    }
};

// Update internship skill requirement
const updateInternshipSkill = async (req, res) => {
    try {
        const internshipId = Number(req.params.internshipId);
        const skillId = Number(req.params.skillId);

        const {
            required_proficiency,
            importance_weight
        } = req.body || {};

        if (
            !isValidId(internshipId) ||
            !isValidId(skillId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid internship or skill ID."
            });
        }

        const validationError = validateRequirements(
            required_proficiency,
            importance_weight
        );

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const skill =
            await internshipSkillModel.updateInternshipSkill(
                internshipId,
                skillId,
                required_proficiency,
                importance_weight
            );

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Skill requirement not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Skill requirement updated successfully.",
            skill
        });

    } catch (error) {
        console.error("Update internship skill error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update skill requirement."
        });
    }
};

// Remove internship skill requirement
const removeInternshipSkill = async (req, res) => {
    try {
        const internshipId = Number(req.params.internshipId);
        const skillId = Number(req.params.skillId);

        if (
            !isValidId(internshipId) ||
            !isValidId(skillId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid internship or skill ID."
            });
        }

        const skill =
            await internshipSkillModel.removeInternshipSkill(
                internshipId,
                skillId
            );

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Skill requirement not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Skill requirement removed successfully."
        });

    } catch (error) {
        console.error("Remove internship skill error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to remove skill requirement."
        });
    }
};

module.exports = {
    getInternshipSkills,
    addInternshipSkill,
    updateInternshipSkill,
    removeInternshipSkill
};
