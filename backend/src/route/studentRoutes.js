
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

// Import image upload middleware
const upload = require("../middleware/uploadMiddleware");

// Student registration with mandatory profile picture
router.post(
    "/register",
    (req, res, next) => {
        upload.single("profile_picture")(req, res, (error) => {
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.message
                });
            }

            next();
        });
    },
    registerStudent
);

// Student login
router.post("/login", loginStudent);

// Get logged-in student's profile
router.get("/profile", verifyToken, getStudentProfile);

module.exports = router;
