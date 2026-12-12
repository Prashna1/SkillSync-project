
const db = require("../config/db");

console.log("Checking SkillSync database connection...");

db.query("SELECT 1 AS connection_status", (err, result) => {
    if (err) {
        console.error("Database connection failed:", err.message);
        return;
    }

    console.log("Database connection successful!");
    console.log("Test result:", result);

    process.exit(0);
});
