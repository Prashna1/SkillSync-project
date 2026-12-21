const db = require("../config/db");

// Register a new student
const createStudent = (name, email, passwordHash, profilePicture, callback) => {
    const sql = `
        INSERT INTO student_details
        (name, email, password_hash, profile_picture)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, email, passwordHash, profilePicture],
        callback
    );
};

// Find student by email for login
const getStudentByEmail = (email, callback) => {
    const sql = `
        SELECT * FROM student_details
        WHERE email = ?
    `;

    db.query(sql, [email], callback);
};

// Find student by ID for profile and dashboard
const getStudentById = (studentId, callback) => {
    const sql = `
        SELECT student_id, name, email, role, profile_picture, created_at
        FROM student_details
        WHERE student_id = ?
    `;

    db.query(sql, [studentId], callback);
};

module.exports = {
    createStudent,
    getStudentByEmail,
    getStudentById
};