const studentModel = require("../models/studentModel");
const bcrypt = require("bcrypt");

const registerStudent = (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Please fill all fields"
        });
    }

    bcrypt.hash(password, 10, (err, passwordHash) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Password encryption failed"
            });
        }

        studentModel.createStudent(name, email, passwordHash, (err) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Registration failed",
                    error: err.message
                });
            }

            res.status(201).json({
                success: true,
                message: "Student registered successfully!"
            });
        });
    });
};

module.exports = { registerStudent };