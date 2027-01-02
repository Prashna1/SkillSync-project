const express = require("express");
const cors = require("cors");
const path = require("path");

// Load environment variables
require("dotenv").config();

// Connect to PostgreSQL database
require("./src/config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded profile pictures
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to SkillSync!");
});

// Student Skill routes
const studentSkillRoutes = require("./src/route/studentSkillRoutes");
app.use("/api/students/skills", studentSkillRoutes);

// Student routes
const studentRoutes = require("./src/route/studentRoutes");
app.use("/api/students", studentRoutes);

// Internship routes
const internshipRoutes = require("./src/route/internshipRoutes");
app.use("/api/internships", internshipRoutes);

// Internship Skill Requirements routes
const internshipSkillRoutes = require("./src/route/internshipSkillRoutes");
app.use("/api/internships", internshipSkillRoutes);

// Application routes
const applicationRoutes = require("./src/route/applicationRoutes");
app.use("/api/applications", applicationRoutes);

// Saved internship routes
const savedInternshipRoutes = require("./src/route/savedInternshipRoutes");
app.use("/api/saved-internships", savedInternshipRoutes);

// Skill Assessment routes
const quizRoutes = require("./src/route/quizRoutes");
app.use("/api/quiz", quizRoutes);

// Skill Management routes
const skillRoutes = require("./src/route/skillRoutes");
app.use("/api/skills", skillRoutes);

// Internship Matching routes
const matchingRoutes = require("./src/route/matchingRoutes");
app.use("/api/matching", matchingRoutes);

// API test route
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "SkillSync API is working successfully!"
    });
});

// Server configuration
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
    console.log(`SkillSync server running on port ${PORT}`);
});