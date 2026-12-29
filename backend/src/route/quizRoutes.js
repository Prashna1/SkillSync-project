const express = require("express");

const router = express.Router();

const {
    getQuestions,
    startAttempt,
    submitAttempt,
    getAttemptResult
} = require("../controller/quizController");

const {
    getAssessmentHistory
} = require("../controller/quizHistoryController");

const {
    getAssessmentStatus
} = require("../controller/quizStatusController");

const verifyToken = require("../middleware/authMiddleware");

const allowRoles = require("../middleware/roleMiddleware");


// Only authenticated students can access assessments.
router.use(
    verifyToken,
    allowRoles("Student")
);


// Get assessment questions.
router.get("/questions", getQuestions);


// Check unfinished assessment.
router.get("/status", getAssessmentStatus);


// Start or resume assessment.
router.post("/start", startAttempt);


// Submit assessment.
router.post("/submit", submitAttempt);


// Get assessment history.
router.get("/history", getAssessmentHistory);


// Get detailed assessment result.
router.get("/result/:attemptId", getAttemptResult);


module.exports = router;