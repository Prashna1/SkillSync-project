const db = require("../config/db");

const createStudent = (name, email, passwordHash, callback) => {
    const sql = `
        INSERT INTO student_details (name, email, password_hash)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [name, email, passwordHash], callback);
};

module.exports = { createStudent };