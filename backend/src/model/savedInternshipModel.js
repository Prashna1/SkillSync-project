
const db = require("../config/db");

// SAVE internship
const saveInternship = (studentId, internshipId, callback) => {
    const sql = `
        INSERT INTO saved_internships (student_id, internship_id)
        VALUES (?, ?)
    `;

    db.query(sql, [studentId, internshipId], callback);
};

// GET saved internships by student
const getSavedInternships = (studentId, callback) => {
    const sql = `
        SELECT 
            saved_internships.saved_id,
            saved_internships.saved_at,
            internships.*
        FROM saved_internships
        JOIN internships
            ON saved_internships.internship_id = internships.internship_id
        WHERE saved_internships.student_id = ?
        ORDER BY saved_internships.saved_at DESC
    `;

    db.query(sql, [studentId], callback);
};

// REMOVE saved internship
const removeSavedInternship = (studentId, internshipId, callback) => {
    const sql = `
        DELETE FROM saved_internships
        WHERE student_id = ?
        AND internship_id = ?
    `;

    db.query(sql, [studentId, internshipId], callback);
};

module.exports = {
    saveInternship,
    getSavedInternships,
    removeSavedInternship
};
