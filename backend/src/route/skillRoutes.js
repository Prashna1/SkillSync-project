const express = require("express");
const router = express.Router();

const {
    getAllSkills,
    getSkillById,
    createSkill
} = require("../controller/skillController");

const verifyToken = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// Students and Admins can view skills
router.get(
    "/",
    verifyToken,
    allowRoles("Student", "Admin"),
    getAllSkills
);

router.get(
    "/:id",
    verifyToken,
    allowRoles("Student", "Admin"),
    getSkillById
);

// Only Admins can create skills
router.post(
    "/",
    verifyToken,
    allowRoles("Admin"),
    createSkill
);

module.exports = router;