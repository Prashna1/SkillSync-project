
const express = require("express");
const router = express.Router();

// Import student controller functions
const {
    registerStudent,
    loginStudent,
    getStudentProfile
} = require("../controller/studentController");

// Import authentication middleware
const verifyToken = require("../middleware/authMiddleware");

// Student registration
router.post("/register", registerStudent);

// Student login
router.post("/login", loginStudent);

// Get logged-in student's profile
router.get("/profile", verifyToken, getStudentProfile);

module.exports = router;
