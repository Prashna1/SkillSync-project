
const studentModel = require("../model/studentModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// ==========================================
// 1. STUDENT REGISTRATION
// ==========================================

const registerStudent = (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Please fill all fields"
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters"
        });
    }

    bcrypt.hash(password, 10, (err, passwordHash) => {
        if (err) {
            console.error("Password hashing error:", err);

            return res.status(500).json({
                success: false,
                message: "Password encryption failed"
            });
        }

        studentModel.createStudent(
            name.trim(),
            email.trim(),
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

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
    }

    studentModel.getStudentByEmail(email.trim(), (err, results) => {
        if (err) {
            console.error("Login database error:", err);

            return res.status(500).json({
                success: false,
                message: "Login failed"
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const student = results[0];

        bcrypt.compare(password, student.password_hash, (err, isMatch) => {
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

            if (!process.env.JWT_SECRET) {
                return res.status(500).json({
                    success: false,
                    message: "JWT configuration is missing"
                });
            }

            const token = jwt.sign(
                { student_id: student.student_id },
                process.env.JWT_SECRET,
                { expiresIn: "1d" }
            );

            return res.status(200).json({
                success: true,
                message: "Login successful",
                token: token,
                student: {
                    student_id: student.student_id,
                    name: student.name,
                    email: student.email,
                    role: student.role
                }
            });
        });
    });
};


// ==========================================
// 3. GET LOGGED-IN STUDENT PROFILE
// ==========================================

const getStudentProfile = (req, res) => {
    const studentId = req.student.student_id;

    studentModel.getStudentById(studentId, (err, results) => {
        if (err) {
            console.error("Profile error:", err);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch student profile"
            });
        }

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
