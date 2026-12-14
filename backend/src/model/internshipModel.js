
const db = require("../config/db");

// CREATE internship
const createInternship = (internship, callback) => {
    const sql = `
        INSERT INTO internships
        (title, company_name, description, required_skills,
         location, internship_type, application_deadline)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        internship.title,
        internship.company_name,
        internship.description,
        internship.required_skills,
        internship.location,
        internship.internship_type,
        internship.application_deadline
    ];

    db.query(sql, values, callback);
};

// GET all internships
const getAllInternships = (callback) => {
    const sql = "SELECT * FROM internships ORDER BY created_at DESC";
    db.query(sql, callback);
};

// GET internship by ID
const getInternshipById = (id, callback) => {
    const sql = "SELECT * FROM internships WHERE internship_id = ?";
    db.query(sql, [id], callback);
};

// UPDATE internship
const updateInternship = (id, internship, callback) => {
    const sql = `
        UPDATE internships
        SET title = ?,
            company_name = ?,
            description = ?,
            required_skills = ?,
            location = ?,
            internship_type = ?,
            application_deadline = ?
        WHERE internship_id = ?
    `;

    const values = [
        internship.title,
        internship.company_name,
        internship.description,
        internship.required_skills,
        internship.location,
        internship.internship_type,
        internship.application_deadline,
        id
    ];

    db.query(sql, values, callback);
};

// DELETE internship
const deleteInternship = (id, callback) => {
    const sql = "DELETE FROM internships WHERE internship_id = ?";
    db.query(sql, [id], callback);
};

module.exports = {
    createInternship,
    getAllInternships,
    getInternshipById,
    updateInternship,
    deleteInternship
};
