const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Create uploads folder if it does not exist
const uploadDirectory = path.join(__dirname, "../../uploads");

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Configure image storage
const storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, uploadDirectory);
    },

    filename: (req, file, callback) => {
        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1E9);

        callback(
            null,
            uniqueName + path.extname(file.originalname).toLowerCase()
        );
    }
});

// Accept image files only
const fileFilter = (req, file, callback) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];

    if (allowedTypes.includes(file.mimetype)) {
        callback(null, true);
    } else {
        callback(new Error("Only JPG, JPEG and PNG images are allowed."));
    }
};

// Configure upload limits
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024
    }
});

module.exports = upload;