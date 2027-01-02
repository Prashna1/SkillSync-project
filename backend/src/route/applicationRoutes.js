const express = require("express");
const router = express.Router();

const applicationController = require("../controller/applicationController");
const applicantMatchingController = require("../controller/applicantMatchingController");

const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

// Student: Apply for an internship
router.post(
    "/apply/:internshipId",
    authMiddleware,
    allowRoles("Student"),
    applicationController.applyForInternship
);

// Student: Get personal applications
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

// Admin: Get all applications
router.get(
    "/all",
    authMiddleware,
    allowRoles("Admin"),
    applicationController.getAllApplications
);

// Admin: Get applicant skill matches
router.get(
    "/matches",
    authMiddleware,
    allowRoles("Admin"),
    applicantMatchingController.getApplicantMatches
);

// Admin: Update application status
router.put(
    "/:id/status",
    authMiddleware,
    allowRoles("Admin"),
    applicationController.updateApplicationStatus
);

module.exports = router;