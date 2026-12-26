
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const studentModel = require("../model/studentModel");
const transporter = require("../config/email");

// Register a new student
const registerStudent = (req, res) => {
    let { name, email, password } = req.body || {};

    const profilePicture = req.file
        ? `/uploads/${req.file.filename}`
        : null;

    const removeUploadedFile = () => {
        if (req.file) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.error("File deletion error:", err);
            });
        }
    };

    if (!name || !email || !password) {
        removeUploadedFile();
        return res.status(400).json({
            success: false,
            message: "Please fill all fields"
        });
    }

    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Profile picture is required"
        });
    }

    name = name.trim();
    email = email.trim().toLowerCase();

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

    if (name.length < 2 || name.length > 100) {
        removeUploadedFile();
        return res.status(400).json({
            success: false,
            message: "Name must be between 2 and 100 characters"
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        removeUploadedFile();
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address"
        });
    }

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

    if (!email || !password || typeof email !== "string") {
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


// Request password reset
const forgotPassword = (req, res) => {
    const { email } = req.body || {};

    if (!email || typeof email !== "string") {
        return res.status(400).json({
            success: false,
            message: "Email is required"
        });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const genericResponse = {
        success: true,
        message: "If an account exists with this email, a password reset link will be sent."
    };

    studentModel.getStudentByEmail(normalizedEmail, (err, students) => {
        if (err) {
            console.error("Forgot password lookup error:", err);
            return res.status(500).json({
                success: false,
                message: "Unable to process your request"
            });
        }

        if (!students || students.length === 0) {
            return res.status(200).json(genericResponse);
        }

        const student = students[0];

        const resetToken = crypto.randomBytes(32).toString("hex");
        const tokenHash = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

        studentModel.invalidatePasswordResetTokens(
            student.student_id,
            (invalidateErr) => {
                if (invalidateErr) {
                    console.error("Token invalidation error:", invalidateErr);
                    return res.status(500).json({
                        success: false,
                        message: "Unable to process your request"
                    });
                }

                studentModel.createPasswordResetToken(
                    student.student_id,
                    tokenHash,
                    expiresAt,
                    async (saveErr) => {
                        if (saveErr) {
                            console.error("Token save error:", saveErr);
                            return res.status(500).json({
                                success: false,
                                message: "Unable to process your request"
                            });
                        }

                        const resetLink =
                            `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

                        try {
                            await transporter.sendMail({
                                from: process.env.EMAIL_USER,
                                to: student.email,
                                subject: "SkillSync Password Reset",
                                text: `Use this link to reset your SkillSync password. This link expires in 15 minutes: ${resetLink}`,
                                html: `
                                    <h2>Reset Your SkillSync Password</h2>
                                    <p>We received a request to reset your password.</p>
                                    <p>
                                        <a href="${resetLink}">
                                            Reset My Password
                                        </a>
                                    </p>
                                    <p>This link expires in 15 minutes.</p>
                                    <p>If you did not request this, ignore this email.</p>
                                `
                            });

                            return res.status(200).json(genericResponse);
                        } catch (emailErr) {
                            console.error("Reset email error:", emailErr);
                            return res.status(500).json({
                                success: false,
                                message: "Unable to send reset email. Please try again."
                            });
                        }
                    }
                );
            }
        );
    });
};


// Reset password
const resetPassword = (req, res) => {
    const { token, password } = req.body || {};

    if (!token || !password) {
        return res.status(400).json({
            success: false,
            message: "Reset token and new password are required"
        });
    }

    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters"
        });
    }

    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    studentModel.getValidPasswordResetToken(tokenHash, (err, tokens) => {
        if (err) {
            console.error("Token verification error:", err);
            return res.status(500).json({
                success: false,
                message: "Password reset failed"
            });
        }

        if (!tokens || tokens.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Reset link is invalid or has expired"
            });
        }

        const resetRecord = tokens[0];

        bcrypt.hash(password, 10, (hashErr, passwordHash) => {
            if (hashErr) {
                console.error("Password hashing error:", hashErr);
                return res.status(500).json({
                    success: false,
                    message: "Password reset failed"
                });
            }

            studentModel.updateStudentPassword(
                resetRecord.student_id,
                passwordHash,
                (updateErr, result) => {
                    if (updateErr || result.affectedRows !== 1) {
                        console.error("Password update error:", updateErr);
                        return res.status(500).json({
                            success: false,
                            message: "Could not update password"
                        });
                    }

                    studentModel.markPasswordResetTokenUsed(
                        resetRecord.id,
                        (markErr) => {
                            if (markErr) {
                                console.error("Token update error:", markErr);
                                return res.status(500).json({
                                    success: false,
                                    message: "Password changed, but reset confirmation failed. Please contact support."
                                });
                            }

                            return res.status(200).json({
                                success: true,
                                message: "Password reset successful. You can now log in."
                            });
                        }
                    );
                }
            );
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


// Update logged-in student's profile
const updateStudentProfile = (req, res) => {
    const studentId = req.student && req.student.student_id;
    const { name, email } = req.body || {};

    if (!studentId) {
        return res.status(401).json({
            success: false,
            message: "Invalid student token"
        });
    }

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        !name.trim() ||
        !email.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: "Name and email are required"
        });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 100) {
        return res.status(400).json({
            success: false,
            message: "Name must be between 2 and 100 characters"
        });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: "Please enter a valid email address"
        });
    }

    studentModel.getStudentByEmail(cleanEmail, (emailErr, students) => {
        if (emailErr) {
            return res.status(500).json({
                success: false,
                message: "Unable to check email"
            });
        }

        const existingAccount = students.find(
            student => student.student_id !== studentId
        );

        if (existingAccount) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        studentModel.getStudentById(studentId, (profileErr, profiles) => {
            if (profileErr || !profiles || profiles.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found"
                });
            }

            const oldProfilePicture = profiles[0].profile_picture;

            const profilePicture = req.file
                ? `/uploads/${req.file.filename}`
                : oldProfilePicture;

            studentModel.updateStudentProfile(
                studentId,
                cleanName,
                cleanEmail,
                profilePicture,
                (updateErr) => {
                    if (updateErr) {
                        if (req.file) {
                            fs.unlink(req.file.path, () => {});
                        }

                        if (updateErr.code === "ER_DUP_ENTRY") {
                            return res.status(409).json({
                                success: false,
                                message: "Email is already registered"
                            });
                        }

                        return res.status(500).json({
                            success: false,
                            message: "Profile update failed"
                        });
                    }

                    if (req.file && oldProfilePicture) {
                        const oldFileName = oldProfilePicture.split("/").pop();
                        const oldFilePath = path.join(
                            __dirname,
                            "../../uploads",
                            oldFileName
                        );

                        fs.unlink(oldFilePath, () => {});
                    }

                    return res.status(200).json({
                        success: true,
                        message: "Profile updated successfully",
                        profile_picture: profilePicture
                    });
                }
            );
        });
    });
};


// Delete logged-in student's account
const deleteStudent = (req, res) => {
    const studentId = req.student && req.student.student_id;

    if (!studentId) {
        return res.status(401).json({
            success: false,
            message: "Invalid student token"
        });
    }

    studentModel.getStudentById(studentId, (profileErr, profiles) => {
        if (profileErr) {
            return res.status(500).json({
                success: false,
                message: "Unable to retrieve student account"
            });
        }

        if (!profiles || profiles.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const profilePicture = profiles[0].profile_picture;

        studentModel.deleteStudent(studentId, (deleteErr, result) => {
            if (deleteErr) {
                console.error("Account deletion error:", deleteErr);

                return res.status(500).json({
                    success: false,
                    message: "Unable to delete account. Check related database records."
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found"
                });
            }

            if (profilePicture) {
                const fileName = profilePicture.split("/").pop();
                const filePath = path.join(
                    __dirname,
                    "../../uploads",
                    fileName
                );

                fs.unlink(filePath, () => {});
            }

            return res.status(200).json({
                success: true,
                message: "Account deleted successfully"
            });
        });
    });
};


module.exports = {
    registerStudent,
    loginStudent,
    getStudentProfile,
    updateStudentProfile,
    deleteStudent,
    forgotPassword,
    resetPassword
};
