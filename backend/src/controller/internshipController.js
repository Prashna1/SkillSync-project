
const internshipModel = require("../model/internshipModel");

// CREATE internship
const createInternship = (req, res) => {
    const {
        title,
        company_name,
        description,
        required_skills,
        location,
        internship_type,
        application_deadline
    } = req.body;

    if (!title || !company_name || !description) {
        return res.status(400).json({
            success: false,
            message: "Title, company name and description are required."
        });
    }

    const internship = {
        title,
        company_name,
        description,
        required_skills,
        location,
        internship_type,
        application_deadline: application_deadline || null
    };

    internshipModel.createInternship(internship, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Failed to create internship."
            });
        }

        res.status(201).json({
            success: true,
            message: "Internship created successfully!",
            internship_id: result.insertId
        });
    });
};

// GET all internships
const getAllInternships = (req, res) => {
    internshipModel.getAllInternships((err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Failed to retrieve internships."
            });
        }

        res.status(200).json({
            success: true,
            internships: results
        });
    });
};

// GET internship by ID
const getInternshipById = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship ID."
        });
    }

    internshipModel.getInternshipById(id, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Failed to retrieve internship."
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Internship not found."
            });
        }

        res.status(200).json({
            success: true,
            internship: results[0]
        });
    });
};

// UPDATE internship
const updateInternship = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship ID."
        });
    }

    const {
        title,
        company_name,
        description,
        required_skills,
        location,
        internship_type,
        application_deadline
    } = req.body;

    if (!title || !company_name || !description) {
        return res.status(400).json({
            success: false,
            message: "Title, company name and description are required."
        });
    }

    const internship = {
        title,
        company_name,
        description,
        required_skills,
        location,
        internship_type,
        application_deadline: application_deadline || null
    };

    internshipModel.updateInternship(id, internship, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Failed to update internship."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Internship not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Internship updated successfully!"
        });
    });
};

// DELETE internship
const deleteInternship = (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship ID."
        });
    }

    internshipModel.deleteInternship(id, (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Failed to delete internship."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Internship not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Internship deleted successfully!"
        });
    });
};

module.exports = {
    createInternship,
    getAllInternships,
    getInternshipById,
    updateInternship,
    deleteInternship
};
