
const db = require("../config/db");

// Register a new student
const createStudent = (name, email, passwordHash, profilePicture, callback) => {
    const sql = `
        INSERT INTO student_details
        (name, email, password_hash, profile_picture)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, email, passwordHash, profilePicture], callback);
};

// Find student by email
const getStudentByEmail = (email, callback) => {
    const sql = `
        SELECT * FROM student_details
        WHERE email = ?
    `;

    db.query(sql, [email], callback);
};

// Find student by ID
const getStudentById = (studentId, callback) => {
    const sql = `
        SELECT student_id, name, email, role, profile_picture, created_at
        FROM student_details
        WHERE student_id = ?
    `;

    db.query(sql, [studentId], callback);
};

// Update student profile
const updateStudentProfile = (
    studentId,
    name,
    email,
    profilePicture,
    callback
) => {
    const sql = `
        UPDATE student_details
        SET name = ?, email = ?, profile_picture = ?
        WHERE student_id = ?
    `;

    db.query(
        sql,
        [name, email, profilePicture, studentId],
        callback
    );
};

// Delete student account
const deleteStudent = (studentId, callback) => {
    const sql = `
        DELETE FROM student_details
        WHERE student_id = ?
    `;

    db.query(sql, [studentId], callback);
};

// Invalidate previous password-reset tokens
const invalidatePasswordResetTokens = (studentId, callback) => {
    const sql = `
        UPDATE password_reset_tokens
        SET used = TRUE
        WHERE student_id = ? AND used = FALSE
    `;

    db.query(sql, [studentId], callback);
};

// Save a new password-reset token
const createPasswordResetToken = (studentId, tokenHash, expiresAt, callback) => {
    const sql = `
        INSERT INTO password_reset_tokens
        (student_id, token_hash, expires_at)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [studentId, tokenHash, expiresAt], callback);
};

// Find a valid, unused password-reset token
const getValidPasswordResetToken = (tokenHash, callback) => {
    const sql = `
        SELECT *
        FROM password_reset_tokens
        WHERE token_hash = ?
        AND used = FALSE
        AND expires_at > NOW()
        ORDER BY created_at DESC
        LIMIT 1
    `;

    db.query(sql, [tokenHash], callback);
};

// Update student password
const updateStudentPassword = (studentId, passwordHash, callback) => {
    const sql = `
        UPDATE student_details
        SET password_hash = ?
        WHERE student_id = ?
    `;

    db.query(sql, [passwordHash, studentId], callback);
};

// Mark reset token as used
const markPasswordResetTokenUsed = (tokenId, callback) => {
    const sql = `
        UPDATE password_reset_tokens
        SET used = TRUE
        WHERE id = ? AND used = FALSE
    `;

    db.query(sql, [tokenId], callback);
};

module.exports = {
    createStudent,
    getStudentByEmail,
    getStudentById,
    updateStudentProfile,
    deleteStudent,
    invalidatePasswordResetTokens,
    createPasswordResetToken,
    getValidPasswordResetToken,
    updateStudentPassword,
    markPasswordResetTokenUsed
};
