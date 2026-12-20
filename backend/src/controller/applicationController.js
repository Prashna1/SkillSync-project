
const applicationModel = require("../model/applicationModel");

// STUDENT: Apply for an internship
const applyForInternship = (req, res) => {
    const studentId = req.student.student_id;
    const internshipId = Number(req.params.internshipId);
    const { cover_letter } = req.body;

    if (!Number.isInteger(internshipId) || internshipId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid internship ID."
        });
    }

    if (!cover_letter || !cover_letter.trim()) {
        return res.status(400).json({
            success: false,
            message: "Cover letter is required."
        });
    }

    applicationModel.createApplication(
        studentId,
        internshipId,
        cover_letter.trim(),
        (err, result) => {
            if (err) {
                console.error(err);

                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(409).json({
                        success: false,
                        message: "You have already applied for this internship."
                    });
                }

                if (err.code === "ER_NO_REFERENCED_ROW_2") {
                    return res.status(404).json({
                        success: false,
                        message: "Internship or student not found."
                    });
                }

                return res.status(500).json({
                    success: false,
                    message: "Failed to submit application."
                });
            }

            res.status(201).json({
                success: true,
                message: "Application submitted successfully!",
                application_id: result.insertId
            });
        }
    );
};

// STUDENT: Get own applications
const getMyApplications = (req, res) => {
    const studentId = req.student.student_id;

    applicationModel.getApplicationsByStudent(studentId, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Failed to retrieve your applications."
            });
        }

        res.status(200).json({
            success: true,
            applications: results
        });
    });
};

// STUDENT: Withdraw a pending application
const withdrawApplication = (req, res) => {
    const studentId = req.student.student_id;
    const applicationId = Number(req.params.id);

    if (!Number.isInteger(applicationId) || applicationId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid application ID."
        });
    }

    applicationModel.withdrawApplication(
        applicationId,
        studentId,
        (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to withdraw application."
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Application not found or it is no longer pending."
                });
            }

            res.status(200).json({
                success: true,
                message: "Application withdrawn successfully!"
            });
        }
    );
};

// ADMIN: Get all applications
const getAllApplications = (req, res) => {
    applicationModel.getAllApplications((err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Failed to retrieve applications."
            });
        }

        res.status(200).json({
            success: true,
            applications: results
        });
    });
};

// ADMIN: Update application status
const updateApplicationStatus = (req, res) => {
    const applicationId = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = [
        "Pending",
        "Reviewed",
        "Accepted",
        "Rejected"
    ];

    if (!Number.isInteger(applicationId) || applicationId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid application ID."
        });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid application status."
        });
    }

    applicationModel.updateApplicationStatus(
        applicationId,
        status,
        (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to update application status."
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Application not found."
                });
            }

            res.status(200).json({
                success: true,
                message: "Application status updated successfully!"
            });
        }
    );
};

module.exports = {
    applyForInternship,
    getMyApplications,
    withdrawApplication,
    getAllApplications,
    updateApplicationStatus
};
