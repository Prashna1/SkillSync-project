
const savedInternshipModel = require("../model/savedInternshipModel");

// SAVE INTERNSHIP
const saveInternship = (req, res) => {
    const studentId = req.student.student_id;
    const internshipId = parseInt(req.params.internshipId, 10);

    if (!Number.isInteger(internshipId) || internshipId <= 0) {
        return res.status(400).json({
            message: "Invalid internship ID."
        });
    }

    savedInternshipModel.saveInternship(
        studentId,
        internshipId,
        (err, result) => {
            if (err) {
                if (err.code === "ER_DUP_ENTRY") {
                    return res.status(409).json({
                        message: "You have already saved this internship."
                    });
                }

                if (err.code === "ER_NO_REFERENCED_ROW_2") {
                    return res.status(404).json({
                        message: "Internship not found."
                    });
                }

                return res.status(500).json({
                    message: "Unable to save internship."
                });
            }

            return res.status(201).json({
                message: "Internship saved successfully!",
                savedId: result.insertId
            });
        }
    );
};

// GET MY SAVED INTERNSHIPS
const getMySavedInternships = (req, res) => {
    const studentId = req.student.student_id;

    savedInternshipModel.getSavedInternships(
        studentId,
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: "Unable to retrieve saved internships."
                });
            }

            return res.status(200).json({
                savedInternships: results
            });
        }
    );
};

// REMOVE SAVED INTERNSHIP
const removeSavedInternship = (req, res) => {
    const studentId = req.student.student_id;
    const internshipId = parseInt(req.params.internshipId, 10);

    if (!Number.isInteger(internshipId) || internshipId <= 0) {
        return res.status(400).json({
            message: "Invalid internship ID."
        });
    }

    savedInternshipModel.removeSavedInternship(
        studentId,
        internshipId,
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Unable to remove saved internship."
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Saved internship not found."
                });
            }

            return res.status(200).json({
                message: "Internship removed from saved list."
            });
        }
    );
};

module.exports = {
    saveInternship,
    getMySavedInternships,
    removeSavedInternship
};
