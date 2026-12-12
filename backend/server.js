
const express = require("express");
const cors = require("cors");

// Load environment variables
require("dotenv").config();

// Connect to MySQL database
require("./src/config/db");

// Import student routes from the new folder
const studentRoutes = require("./src/route/studentRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to SkillSync!");
});

// Student routes
app.use("/api/students", studentRoutes);

// Server port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
    console.log(`SkillSync server running on port ${PORT}`);
});
