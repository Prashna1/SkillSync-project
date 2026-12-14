
const db = require("../config/db");

const allowRoles = (...allowedRoles) => {
    return (req, res, next) => {
        // Check whether the user is authenticated
        if (!req.student || !req.student.student_id) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        // Get the user's current role from the database
        const sql = `
            SELECT role
            FROM student_details
            WHERE student_id = ?
        `;

        db.query(sql, [req.student.student_id], (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    success: false,
                    message: "Unable to verify user role."
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: "User account not found."
                });
            }

            const userRole = (results[0].role || "").toLowerCase();

            const hasPermission = allowedRoles.some(
                role => role.toLowerCase() === userRole
            );

            if (!hasPermission) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. Admin permission required."
                });
            }

            next();
        });
    };
};

module.exports = allowRoles;
