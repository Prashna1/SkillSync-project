
const express = require("express");
const router = express.Router();

const applicationController = require("../controller/applicationController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Student routes
router.post(
    "/apply/:internshipId",
    authMiddleware,
    roleMiddleware("Student"),
    applicationController.applyForInternship
);

router.get(
    "/my-applications",
    authMiddleware,
    roleMiddleware("Student"),
    applicationController.getMyApplications
);

// Admin routes
router.get(
    "/all",
    authMiddleware,
    roleMiddleware("Admin"),
    applicationController.getAllApplications
);

router.put(
    "/:id/status",
    authMiddleware,
    roleMiddleware("Admin"),
    applicationController.updateApplicationStatus
);

module.exports = router;
