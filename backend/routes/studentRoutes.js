
const express = require("express");
const router = express.Router();

// Import controller functions
const {
    registerStudent,
    loginStudent,
    getStudentProfile
} = require("../controllers/studentController");

// Import authentication middleware
const verifyToken = require("../Middleware/authMiddleware");

// Registration route
router.post("/register", registerStudent);

// Login route
router.post("/login", loginStudent);

// Protected student profile route
router.get("/profile", verifyToken, getStudentProfile);

module.exports = router;
