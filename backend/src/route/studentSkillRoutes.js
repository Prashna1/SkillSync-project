const express = require("express");
const router = express.Router();

const {
    getStudentSkillProfile,
    addStudentSkill,
    updateStudentSkill,
    removeStudentSkill
} = require("../controller/studentSkillController");

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// Retrieve complete student skill profile
router.get(
    "/",
    verifyToken,
    allowRoles("Student"),
    getStudentSkillProfile
);

// Add self-reported skill
router.post(
    "/",
    verifyToken,
    allowRoles("Student"),
    addStudentSkill
);

// Update self-reported skill
router.put(
    "/:skillId",
    verifyToken,
    allowRoles("Student"),
    updateStudentSkill
);

// Remove self-reported skill
router.delete(
    "/:skillId",
    verifyToken,
    allowRoles("Student"),
    removeStudentSkill
);

module.exports = router;