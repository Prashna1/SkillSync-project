const express = require("express");
const router = express.Router();

const { registerStudent } = require("../controllers/studentController");

// Student registration route
router.post("/register", registerStudent);

module.exports = router;