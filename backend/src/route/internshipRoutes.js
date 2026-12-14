
const express = require("express");
const router = express.Router();

const {
    createInternship,
    getAllInternships,
    getInternshipById,
    updateInternship,
    deleteInternship
} = require("../controller/internshipController");

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// Students and Admins can view internships
router.get("/", verifyToken, getAllInternships);
router.get("/:id", verifyToken, getInternshipById);

// Only Admins can create internships
router.post("/", verifyToken, allowRoles("Admin"), createInternship);

// Only Admins can update internships
router.put("/:id", verifyToken, allowRoles("Admin"), updateInternship);

// Only Admins can delete internships
router.delete("/:id", verifyToken, allowRoles("Admin"), deleteInternship);

module.exports = router;
