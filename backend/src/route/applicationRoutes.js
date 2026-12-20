
const express = require("express");
const router = express.Router();

const applicationController = require("../controller/applicationController");
const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// Student routes
router.post(
    "/apply/:internshipId",
    authMiddleware,
    allowRoles("Student"),
    applicationController.applyForInternship
);

router.get(
    "/my-applications",
    authMiddleware,
    allowRoles("Student"),
    applicationController.getMyApplications
);

// Student: Withdraw a pending application
router.delete(
    "/:id/withdraw",
    authMiddleware,
    allowRoles("Student"),
    applicationController.withdrawApplication
);

// Admin routes
router.get(
    "/all",
    authMiddleware,
    allowRoles("Admin"),
    applicationController.getAllApplications
);

router.put(
    "/:id/status",
    authMiddleware,
    allowRoles("Admin"),
    applicationController.updateApplicationStatus
);

module.exports = router;
