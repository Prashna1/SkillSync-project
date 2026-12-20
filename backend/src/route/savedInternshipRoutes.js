
const express = require("express");
const router = express.Router();

const {
    saveInternship,
    getMySavedInternships,
    removeSavedInternship
} = require("../controller/savedInternshipController");

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// All saved internship routes are for authenticated students
router.use(verifyToken, allowRoles("Student"));

// Save an internship
router.post("/:internshipId", saveInternship);

// Get my saved internships
router.get("/", getMySavedInternships);

// Remove a saved internship
router.delete("/:internshipId", removeSavedInternship);

module.exports = router;
