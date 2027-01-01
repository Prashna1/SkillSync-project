const express = require("express");
const router = express.Router();

const {
    getRecommendations,
    getInternshipMatch,
    getSkillGapAnalysis
} = require("../controller/matchingController");

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// Personalized internship recommendations
router.get(
    "/recommendations",
    verifyToken,
    allowRoles("Student"),
    getRecommendations
);

// Internship-specific skill gap analysis
router.get(
    "/:internshipId/gaps",
    verifyToken,
    allowRoles("Student"),
    getSkillGapAnalysis
);

// Individual internship match
router.get(
    "/:internshipId",
    verifyToken,
    allowRoles("Student"),
    getInternshipMatch
);

module.exports = router;