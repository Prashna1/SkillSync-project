const MatchingModel = require("../model/matchingModel");
const MatchingService = require("../service/matchingService");

// Validate internship ID
const isValidId = (value) => {
    return (
        Number.isSafeInteger(value) &&
        value > 0 &&
        value <= 2147483647
    );
};

// Retrieve personalized internship recommendations
const getRecommendations = async (req, res) => {
    try {
        const studentId = req.student?.student_id;

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        const [internships, profile] = await Promise.all([
            MatchingModel.getActiveInternships(),
            MatchingModel.getStudentProficiencyProfile(studentId)
        ]);

        const internshipIds = internships.map(
            (internship) => internship.internship_id
        );

        const requirements =
            await MatchingModel.getAllInternshipRequirements(
                internshipIds
            );

        const recommendations =
            MatchingService.generateRecommendations(
                internships,
                requirements,
                profile.combined_skills
            );

        return res.status(200).json({
            success: true,
            student_id: studentId,

            has_assessed_skills: profile.has_assessed_skills,

            total_assessed_skills:
                profile.total_assessed_skills,

            total_self_reported_skills:
                profile.total_self_reported_skills,

            total_internships: recommendations.length,

            total_matched_internships:
                recommendations.filter(
                    (internship) => internship.match_available
                ).length,

            message: profile.combined_skills.length === 0
                ? "Complete a skill assessment or add your skills to receive personalized recommendations."
                : "Internship recommendations retrieved successfully.",

            recommendations
        });

    } catch (error) {
        console.error("Get recommendations error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve internship recommendations."
        });
    }
};

// Retrieve matching details for a specific internship
const getInternshipMatch = async (req, res) => {
    try {
        const studentId = req.student?.student_id;
        const internshipId = Number(req.params.internshipId);

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        if (!isValidId(internshipId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid internship ID."
            });
        }

        const internship =
            await MatchingModel.getInternshipById(internshipId);

        if (!internship) {
            return res.status(404).json({
                success: false,
                message: "Internship not found."
            });
        }

        const [requirements, profile] = await Promise.all([
            MatchingModel.getInternshipRequirements(
                internshipId
            ),

            MatchingModel.getStudentProficiencyProfile(
                studentId
            )
        ]);

        const match = MatchingService.calculateMatch(
            requirements,
            profile.combined_skills
        );

        return res.status(200).json({
            success: true,
            student_id: studentId,
            internship,
            has_assessed_skills: profile.has_assessed_skills,
            match
        });

    } catch (error) {
        console.error("Get internship match error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve internship match."
        });
    }
};

// Retrieve internship-specific skill gap analysis
const getSkillGapAnalysis = async (req, res) => {
    try {
        const studentId = req.student?.student_id;
        const internshipId = Number(req.params.internshipId);

        if (!studentId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized access."
            });
        }

        if (!isValidId(internshipId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid internship ID."
            });
        }

        const internship =
            await MatchingModel.getInternshipById(internshipId);

        if (!internship) {
            return res.status(404).json({
                success: false,
                message: "Internship not found."
            });
        }

        const [requirements, profile] = await Promise.all([
            MatchingModel.getInternshipRequirements(
                internshipId
            ),

            MatchingModel.getStudentProficiencyProfile(
                studentId
            )
        ]);

        const match = MatchingService.calculateMatch(
            requirements,
            profile.combined_skills
        );

        // Generate personalized learning suggestions
        const learningSuggestions = [
            ...match.skill_gaps.map((skill) => ({
                skill_id: skill.skill_id,
                skill_name: skill.skill_name,
                current_proficiency: skill.student_proficiency,
                target_proficiency: skill.required_proficiency,
                proficiency_gap: skill.proficiency_gap,
                importance_weight: skill.importance_weight,

                priority:
                    skill.importance_weight >= 4
                        ? "High"
                        : skill.importance_weight >= 3
                            ? "Medium"
                            : "Low",

                suggestion:
                    `Improve your ${skill.skill_name} proficiency from ${skill.student_proficiency}% to ${skill.required_proficiency}% through targeted learning and practical projects.`
            })),

            ...match.missing_skills.map((skill) => ({
                skill_id: skill.skill_id,
                skill_name: skill.skill_name,
                current_proficiency: null,
                target_proficiency: skill.required_proficiency,
                proficiency_gap: null,
                importance_weight: skill.importance_weight,

                priority:
                    skill.importance_weight >= 4
                        ? "High"
                        : skill.importance_weight >= 3
                            ? "Medium"
                            : "Low",

                suggestion:
                    `Assess your existing knowledge of ${skill.skill_name} or begin learning it to work towards ${skill.required_proficiency}% proficiency.`
            }))
        ];

        // Prioritize important skills
        learningSuggestions.sort(
            (a, b) =>
                b.importance_weight - a.importance_weight ||
                (b.proficiency_gap ?? 0) -
                (a.proficiency_gap ?? 0)
        );

        let message;

        if (!match.match_available) {
            message = match.reason;
        } else if (learningSuggestions.length === 0) {
            message =
                "Your current skill profile meets all defined internship skill requirements.";
        } else {
            message =
                "Review your skill gaps and learning suggestions to improve your internship compatibility.";
        }

        return res.status(200).json({
            success: true,
            student_id: studentId,
            internship_id: internshipId,
            internship_title: internship.title,
            company_name: internship.company_name,

            match_available: match.match_available,
            match_percentage: match.match_percentage,
            match_level: match.match_level,

            total_required_skills: match.total_required_skills,
            total_matching_skills: match.matching_skills.length,
            total_missing_skills: match.missing_skills.length,
            total_skill_gaps: match.skill_gaps.length,

            matching_skills: match.matching_skills,
            missing_skills: match.missing_skills,
            skill_gaps: match.skill_gaps,
            skill_details: match.skill_details,

            total_learning_suggestions:
                learningSuggestions.length,

            learning_suggestions: learningSuggestions,

            message
        });

    } catch (error) {
        console.error("Get skill gap analysis error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve skill gap analysis."
        });
    }
};

module.exports = {
    getRecommendations,
    getInternshipMatch,
    getSkillGapAnalysis
};