
const db = require("../config/db");

// Apply for an internship
const createApplication = (studentId, internshipId, coverLetter, callback) => {
    const sql = `
        INSERT INTO applications
        (student_id, internship_id, cover_letter)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [studentId, internshipId, coverLetter], callback);
};

// Get all applications submitted by a student
const getApplicationsByStudent = (studentId, callback) => {
    const sql = `
        SELECT 
            a.*,
            i.title,
            i.company_name AS company
        FROM applications a
        JOIN internships i 
            ON a.internship_id = i.internship_id
        WHERE a.student_id = ?
        ORDER BY a.applied_at DESC
    `;

    db.query(sql, [studentId], callback);
};

// Get all applications for admin
const getAllApplications = (callback) => {
    const sql = `
        SELECT 
            a.*,
            s.name AS student_name,
            s.email AS student_email,
            i.title,
            i.company_name AS company
        FROM applications a
        JOIN student_details s 
            ON a.student_id = s.student_id
        JOIN internships i 
            ON a.internship_id = i.internship_id
        ORDER BY a.applied_at DESC
    `;

    db.query(sql, callback);
};

// Update application status
const updateApplicationStatus = (applicationId, status, callback) => {
    const sql = `
        UPDATE applications
        SET status = ?
        WHERE application_id = ?
    `;

    db.query(sql, [status, applicationId], callback);
};

// Withdraw a pending application belonging to a student
const withdrawApplication = (applicationId, studentId, callback) => {
    const sql = `
        DELETE FROM applications
        WHERE application_id = ?
        AND student_id = ?
        AND status = 'Pending'
    `;

    db.query(sql, [applicationId, studentId], callback);
};

module.exports = {
    createApplication,
    getApplicationsByStudent,
    getAllApplications,
    updateApplicationStatus,
    withdrawApplication
};
