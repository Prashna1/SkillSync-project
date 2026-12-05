const express = require("express");
const cors = require("cors");

require("dotenv").config();
require("./config/db");

const studentRoutes = require("./routes/studentRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
    res.send("Welcome to SkillSync!");
});

// Student routes
app.use("/api/students", studentRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`SkillSync server running on port ${PORT}`);
});