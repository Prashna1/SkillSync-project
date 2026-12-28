
const { Pool } = require("pg");
require("dotenv").config();

const db = new Pool({
    host: process.env.PG_HOST || "localhost",
    user: process.env.PG_USER || "postgres",
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE || "skillsync",
    port: Number(process.env.PG_PORT) || 5432,
});

db.on("connect", () => {
    console.log("PostgreSQL Database Connected Successfully!");
});

db.on("error", (err) => {
    console.error("PostgreSQL Database Error:", err.message);
});

module.exports = db;
