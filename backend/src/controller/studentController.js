const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const studentModel = require("../model/studentModel");

// Register a new student
const registerStudent = (req, res) => {
    let { name, email, password } = req.body || {};

    const profilePicture = req.file
        ? `/uploads/${req.file.filename}`
        : null;

    // Remove uploaded file if registration fails
    const removeUploadedFile = () => {
        if (req.file) {
            fs.unlink(req.file.path, (err) => {
                if (err) {
                    console.error("File deletion error:", err);
                }
            });
        }
    };

    // Check required fields
    if (!name || !email || !password) {
        removeUploadedFile();

        return res.status(400).json({
            success: false,
            message: "Please fill all fields"
        });
    }

    // Require profile picture
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Profile picture is required"
        });
    }

    // Remove unnecessary spaces
    name = name.trim();
    email = email.trim().toLowerCase();

    // Validate empty values
    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !password.trim()
    ) {
        removeUploadedFile();

        return res.status(400).json({
            success: false,
            message: "Fields cannot contain only spaces"
        });
    }

    // Validate name length
    if (name.length < 2 || name.length > 100) {
        removeUploadedFile();

        return res.status(400).json({
            success: false,
            message: "Name must be between 2 and 100 characters"
        });
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        removeUploadedFile();

        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address"
        });
    }

    // Validate password
    if (password.length < 8) {
        removeUploadedFile();

        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters"
        });
    }

    bcrypt.hash(password, 10, (err, passwordHash) => {
        if (err) {
            console.error("Password hashing error:", err);
            removeUploadedFile();

            return res.status(500).json({
                success: false,
                message: "Password encryption failed"
            });
        }

        studentModel.createStudent(
            name,
            email,
            passwordHash,
            profilePicture,
            (err) => {
                if (err) {
                    console.error("Registration error:", err);
                    removeUploadedFile();

                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            success: false,
                            message: "Email is already registered"
                        });
                    }

                    return res.status(500).json({
                        success: false,
                        message: "Registration failed"
                    });
                }

                return res.status(201).json({
                    success: true,
                    message: "Student registered successfully!",
                    profile_picture: profilePicture
                });
            }
        );
    });
};

// Student login
const loginStudent = (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    studentModel.getStudentByEmail(normalizedEmail, (err, students) => {
        if (err) {
            console.error("Login error:", err);

            return res.status(500).json({
                success: false,
                message: "Login failed"
            });
        }

        if (!students || students.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const student = students[0];

        bcrypt.compare(password, student.password_hash, (compareErr, isMatch) => {
            if (compareErr) {
                console.error("Password comparison error:", compareErr);

                return res.status(500).json({
                    success: false,
                    message: "Login failed"
                });
            }

            if (!isMatch) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            const token = jwt.sign(
                {
                    student_id: student.student_id,
                    role: student.role
                },
                process.env.JWT_SECRET,
                { expiresIn: "1h" }
            );

            return res.status(200).json({
                success: true,
                message: "Login successful",
                token,
                student: {
                    student_id: student.student_id,
                    name: student.name,
                    email: student.email,
                    role: student.role,
                    profile_picture: student.profile_picture
                }
            });
        });
    });
};

// Get logged-in student's profile
const getStudentProfile = (req, res) => {
    const studentId = req.student && req.student.student_id;

    if (!studentId) {
        return res.status(401).json({
            success: false,
            message: "Invalid student token"
        });
    }

    studentModel.getStudentById(studentId, (err, students) => {
        if (err) {
            console.error("Profile error:", err);

            return res.status(500).json({
                success: false,
                message: "Failed to retrieve profile"
            });
        }

        if (!students || students.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        return res.status(200).json({
            success: true,
            student: students[0]
        });
    });
};

module.exports = {
    registerStudent,
    loginStudent,
    getStudentProfile
};