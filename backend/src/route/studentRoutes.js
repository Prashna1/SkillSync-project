
const express = require("express");
const router = express.Router();

// Import student controller functions
const {
    registerStudent,
    loginStudent,
    getStudentProfile,
    updateStudentProfile,
    deleteStudent,
    forgotPassword,
    resetPassword
} = require("../controller/studentController");

// Authentication middleware
const verifyToken = require("../middleware/authMiddleware");

// Image upload middleware
const upload = require("../middleware/uploadMiddleware");

// Handle image upload errors
const handleProfileUpload = (req, res, next) => {
    upload.single("profile_picture")(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        next();
    });
};

// Student registration
router.post(
    "/register",
    handleProfileUpload,
    registerStudent
);

// Student login
router.post("/login", loginStudent);

// Forgot password
router.post("/forgot-password", forgotPassword);

// Reset password
router.post("/reset-password", resetPassword);

// Get student profile
router.get("/profile", verifyToken, getStudentProfile);

// Update student profile
router.put(
    "/profile",
    verifyToken,
    handleProfileUpload,
    updateStudentProfile
);

// Delete student account
router.delete("/profile", verifyToken, deleteStudent);

module.exports = router;
