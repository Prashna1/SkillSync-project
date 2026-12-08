
const jwt = require("jsonwebtoken");

// Authentication Middleware
const verifyToken = (req, res, next) => {

    // Get token from request header
    const authHeader = req.headers.authorization;

    // Check if token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Access denied. No token provided."
        });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    // Verify token
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {

        if (err) {
            return res.status(403).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        // Store student information in request
        req.student = decoded;

        // Continue to the next function
        next();
    });
};

module.exports = verifyToken;
