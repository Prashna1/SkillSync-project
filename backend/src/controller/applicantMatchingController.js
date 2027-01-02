const applicationModel = require("../model/applicationModel");
const matchingModel = require("../model/matchingModel");
const matchingService = require("../service/matchingService");

// Load all internship applications
const loadApplications = () => {
    return new Promise((resolve, reject) => {
        applicationModel.getAllApplications((error, results) => {
            if (error) {
                return reject(error);
            }

            resolve(results || []);
        });
    });
};

// Get applicant skill compatibility for administrators
const getApplicantMatches = async (req, res) => {
    try {
        const applications = await loadApplications();

        if (applications.length === 0) {
            return res.status(200).json({
                success: true,
                total_applications: 0,
                total_available_matches: 0,
                applications: []
            });
        }

        // Identify unique students and internships
        const studentIds = [
            ...new Set(
                applications.map(
                    (application) => application.student_id
                )
            )
        ];

        const internshipIds = [
            ...new Set(
                applications.map(
                    (application) => application.internship_id
                )
            )
        ];

        const studentProfiles = new Map();
        const internshipRequirements = new Map();

        // Load student proficiency profiles
        for (const studentId of studentIds) {
            const profile =
                await matchingModel.getStudentProficiencyProfile(
                    studentId
                );

            studentProfiles.set(studentId, profile);
        }

        // Load internship skill requirements
        for (const internshipId of internshipIds) {
            const requirements =
                await matchingModel.getInternshipRequirements(
                    internshipId
                );

            internshipRequirements.set(
                internshipId,
                requirements || []
            );
        }

        // Calculate skill compatibility for each applicant
        const matchedApplications = applications.map(
            (application) => {
                const profile = studentProfiles.get(
                    application.student_id
                );

                const requirements =
                    internshipRequirements.get(
                        application.internship_id
                    ) || [];

                const studentSkills =
                    profile?.combined_skills || [];

                const match = matchingService.calculateMatch(
                    requirements,
                    studentSkills
                );

                return {
                    ...application,

                    has_assessed_skills:
                        profile?.has_assessed_skills || false,

                    match_available:
                        match.match_available,

                    match_percentage:
                        match.match_percentage ?? null,

                    match_level:
                        match.match_level,

                    match_reason:
                        match.reason || null,

                    total_required_skills:
                        match.total_required_skills ?? 0,

                    total_matching_skills:
                        match.total_matching_skills ?? 0,

                    total_missing_skills:
                        match.total_missing_skills ?? 0,

                    total_skill_gaps:
                        match.total_skill_gaps ?? 0,

                    matching_skills:
                        match.matching_skills || [],

                    missing_skills:
                        match.missing_skills || [],

                    skill_gaps:
                        match.skill_gaps || [],

                    skill_details:
                        match.skill_details || []
                };
            }
        );

        const availableMatches =
            matchedApplications.filter(
                (application) => application.match_available
            ).length;

        return res.status(200).json({
            success: true,
            total_applications: matchedApplications.length,
            total_available_matches: availableMatches,
            applications: matchedApplications
        });

    } catch (error) {
        console.error(
            "Applicant matching error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Failed to calculate applicant skill matches."
        });
    }
};

module.exports = {
    getApplicantMatches
};