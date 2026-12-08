
const studentModel = require("../models/studentModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// ==========================================
// 1. STUDENT REGISTRATION
// ==========================================

const registerStudent = (req, res) => {
    const { name, email, password } = req.body;

    // Check required fields
    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Please fill all fields"
        });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address"
        });
    }

    // Validate password length
    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters"
        });
    }

    // Hash password
    bcrypt.hash(password, 10, (err, passwordHash) => {
        if (err) {
            console.error("Password hashing error:", err);

            return res.status(500).json({
                success: false,
                message: "Password encryption failed"
            });
        }

        // Save student in database
        studentModel.createStudent(
            name,
            email,
            passwordHash,
            (err) => {
                if (err) {
                    console.error("Registration error:", err);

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
                    message: "Student registered successfully!"
                });
            }
        );
    });
};


// ==========================================
// 2. STUDENT LOGIN
// ==========================================

const loginStudent = (req, res) => {
    const { email, password } = req.body;

    // Check required fields
    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    // Find student using email
    studentModel.getStudentByEmail(email, (err, results) => {
        if (err) {
            console.error("Login database error:", err);

            return res.status(500).json({
                success: false,
                message: "Login failed"
            });
        }

        // Check if student exists
        if (results.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const student = results[0];

        // Compare entered password with hashed password
        bcrypt.compare(
            password,
            student.password_hash,
            (err, isMatch) => {
                if (err) {
                    console.error("Password comparison error:", err);

                    return res.status(500).json({
                        success: false,
                        message: "Password verification failed"
                    });
                }

                if (!isMatch) {
                    return res.status(401).json({
                        success: false,
                        message: "Invalid email or password"
                    });
                }

                // Generate JWT token
                const token = jwt.sign(
                    {
                        student_id: student.student_id
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: "1d"
                    }
                );

                return res.status(200).json({
                    success: true,
                    message: "Login successful",
                    token: token,
                    student: {
                        student_id: student.student_id,
                        name: student.name,
                        email: student.email
                    }
                });
            }
        );
    });
};


// ==========================================
// 3. GET STUDENT PROFILE
// ==========================================

const getStudentProfile = (req, res) => {

    // Get student ID from verified JWT token
    const studentId = req.student.student_id;

    // Find student using ID
    studentModel.getStudentById(studentId, (err, results) => {

        if (err) {
            console.error("Profile error:", err);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch student profile"
            });
        }

        // Check if student exists
        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student profile not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Student profile fetched successfully",
            student: results[0]
        });
    });
};


// ==========================================
// EXPORT FUNCTIONS
// ==========================================

module.exports = {
    registerStudent,
    loginStudent,
    getStudentProfile
};
