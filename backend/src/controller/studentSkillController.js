const StudentSkill = require("../model/studentSkillModel");

// Validate IDs
const isValidId = (value) => {
    return (
        Number.isSafeInteger(value) &&
        value > 0 &&
        value <= 2147483647
    );
};

// Validate proficiency
const isValidProficiency = (value) => {
    return (
        Number.isInteger(value) &&
        value >= 0 &&
        value <= 100
    );
};

// Retrieve complete student skill profile
const getStudentSkillProfile = async (req, res) => {
    try {
        const studentId = req.student?.student_id;

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        const assessment =
            await StudentSkill.getLatestAssessment(studentId);

        const assessedSkills =
            await StudentSkill.getAssessedSkills(studentId);

        const selfReportedSkills =
            await StudentSkill.getSelfReportedSkills(studentId);

        return res.status(200).json({
            success: true,
            student_id: studentId,
            has_completed_assessment: Boolean(assessment),
            latest_assessment: assessment,
            total_assessed_skills: assessedSkills.length,
            total_self_reported_skills: selfReportedSkills.length,
            assessed_skills: assessedSkills,
            self_reported_skills: selfReportedSkills
        });

    } catch (error) {
        console.error("Get student skill profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve student skill profile."
        });
    }
};

// Add self-reported skill
const addStudentSkill = async (req, res) => {
    try {
        const studentId = req.student?.student_id;

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        const { skill_id, proficiency } = req.body || {};

        if (!isValidId(skill_id)) {
            return res.status(400).json({
                success: false,
                message: "A valid skill ID is required."
            });
        }

        if (!isValidProficiency(proficiency)) {
            return res.status(400).json({
                success: false,
                message: "Proficiency must be an integer between 0 and 100."
            });
        }

        const exists = await StudentSkill.skillExists(skill_id);

        if (!exists) {
            return res.status(404).json({
                success: false,
                message: "Skill not found."
            });
        }

        const skill = await StudentSkill.addStudentSkill(
            studentId,
            skill_id,
            proficiency
        );

        return res.status(201).json({
            success: true,
            message: "Student skill added successfully.",
            skill: {
                ...skill,
                source: "Self-reported"
            }
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "You have already added this skill."
            });
        }

        if (error.code === "23503") {
            return res.status(404).json({
                success: false,
                message: "Student or skill no longer exists."
            });
        }

        console.error("Add student skill error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add student skill."
        });
    }
};

// Update self-reported skill
const updateStudentSkill = async (req, res) => {
    try {
        const studentId = req.student?.student_id;
        const skillId = Number(req.params.skillId);
        const { proficiency } = req.body || {};

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        if (!isValidId(skillId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid skill ID."
            });
        }

        if (!isValidProficiency(proficiency)) {
            return res.status(400).json({
                success: false,
                message: "Proficiency must be an integer between 0 and 100."
            });
        }

        const skill = await StudentSkill.updateStudentSkill(
            studentId,
            skillId,
            proficiency
        );

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Self-reported skill not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Student skill updated successfully.",
            skill: {
                ...skill,
                source: "Self-reported"
            }
        });

    } catch (error) {
        console.error("Update student skill error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update student skill."
        });
    }
};

// Remove self-reported skill
const removeStudentSkill = async (req, res) => {
    try {
        const studentId = req.student?.student_id;
        const skillId = Number(req.params.skillId);

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        if (!isValidId(skillId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid skill ID."
            });
        }

        const skill = await StudentSkill.removeStudentSkill(
            studentId,
            skillId
        );

        if (!skill) {
            return res.status(404).json({
                success: false,
                message: "Self-reported skill not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Student skill removed successfully."
        });

    } catch (error) {
        console.error("Remove student skill error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to remove student skill."
        });
    }
};

module.exports = {
    getStudentSkillProfile,
    addStudentSkill,
    updateStudentSkill,
    removeStudentSkill
};