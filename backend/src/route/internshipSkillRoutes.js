const express = require("express");
const router = express.Router();

const {
    getInternshipSkills,
    addInternshipSkill,
    updateInternshipSkill,
    removeInternshipSkill
} = require("../controller/internshipSkillController");

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// Get internship skill requirements
router.get(
    "/:internshipId/skills",
    verifyToken,
    allowRoles("Student", "Admin"),
    getInternshipSkills
);

// Add internship skill requirement
router.post(
    "/:internshipId/skills",
    verifyToken,
    allowRoles("Admin"),
    addInternshipSkill
);

// Update internship skill requirement
router.put(
    "/:internshipId/skills/:skillId",
    verifyToken,
    allowRoles("Admin"),
    updateInternshipSkill
);

// Remove internship skill requirement
router.delete(
    "/:internshipId/skills/:skillId",
    verifyToken,
    allowRoles("Admin"),
    removeInternshipSkill
);

module.exports = router;