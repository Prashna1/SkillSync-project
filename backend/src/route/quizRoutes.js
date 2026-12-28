
const express = require("express");
const router = express.Router();

const {
    getQuestions,
    startAttempt,
    submitAttempt,
    getAttemptResult
} = require("../controller/quizController");

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// All assessment routes require an authenticated Student.
router.use(verifyToken, allowRoles("Student"));

// Get assessment questions
router.get("/questions", getQuestions);

// Start a new attempt
router.post("/start", startAttempt);

// Submit assessment answers
router.post("/submit", submitAttempt);

// Get a particular attempt's result
router.get("/result/:attemptId", getAttemptResult);

module.exports = router;
