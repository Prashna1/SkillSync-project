// Round numbers to two decimal places
const roundScore = (value) => {
    return Math.round(value * 100) / 100;
};

// Determine match level
const getMatchLevel = (percentage) => {
    if (percentage === null) return "Unavailable";
    if (percentage >= 80) return "Strong Match";
    if (percentage >= 60) return "Good Match";
    if (percentage >= 40) return "Moderate Match";

    return "Low Match";
};

// Calculate internship skill compatibility
const calculateMatch = (requirements, studentSkills) => {
    if (!Array.isArray(requirements) || requirements.length === 0) {
        return {
            match_available: false,
            match_percentage: null,
            match_level: "Unavailable",
            reason: "No skill requirements have been defined.",
            total_required_skills: 0,
            matching_skills: [],
            missing_skills: [],
            skill_gaps: [],
            skill_details: []
        };
    }

    const skillMap = new Map(
        studentSkills.map((skill) => [
            Number(skill.skill_id),
            skill
        ])
    );

    let totalWeight = 0;
    let weightedScore = 0;

    const matchingSkills = [];
    const missingSkills = [];
    const skillGaps = [];
    const skillDetails = [];

    requirements.forEach((requirement) => {
        const skillId = Number(requirement.skill_id);

        const requiredProficiency = Number(
            requirement.required_proficiency
        );

        const importanceWeight = Number(
            requirement.importance_weight
        );

        const studentSkill = skillMap.get(skillId);

        const studentProficiency = studentSkill
            ? Math.min(
                100,
                Math.max(0, Number(studentSkill.proficiency))
            )
            : 0;

        // Cap individual compatibility at 100%
        const compatibility = Math.min(
            studentProficiency / requiredProficiency,
            1
        );

        const gap = Math.max(
            requiredProficiency - studentProficiency,
            0
        );

        weightedScore += compatibility * importanceWeight;
        totalWeight += importanceWeight;

        let status;

        if (!studentSkill) {
            status = "Missing";
        } else if (gap === 0) {
            status = "Matched";
        } else {
            status = "Needs Improvement";
        }

        const detail = {
            skill_id: skillId,
            skill_name: requirement.skill_name,
            category: requirement.category,
            required_proficiency: requiredProficiency,
            student_proficiency: studentSkill
                ? studentProficiency
                : null,
            importance_weight: importanceWeight,
            compatibility_percentage: roundScore(
                compatibility * 100
            ),
            proficiency_gap: studentSkill ? gap : null,
            source: studentSkill
                ? studentSkill.source
                : "Not assessed or reported",
            status
        };

        skillDetails.push(detail);

        if (status === "Matched") {
            matchingSkills.push(detail);
        }

        if (status === "Missing") {
            missingSkills.push(detail);
        }

        if (status === "Needs Improvement") {
            skillGaps.push(detail);
        }
    });

    // Prioritize larger skill gaps and important skills
    skillGaps.sort(
        (a, b) =>
            (b.proficiency_gap * b.importance_weight) -
            (a.proficiency_gap * a.importance_weight)
    );

    missingSkills.sort(
        (a, b) =>
            b.importance_weight - a.importance_weight
    );

    // Do not display a misleading score for empty profiles
    const hasStudentSkills = studentSkills.length > 0;

    const matchPercentage =
        hasStudentSkills && totalWeight > 0
            ? roundScore((weightedScore / totalWeight) * 100)
            : null;

    return {
        match_available: matchPercentage !== null,
        match_percentage: matchPercentage,
        match_level: getMatchLevel(matchPercentage),

        reason: hasStudentSkills
            ? null
            : "Complete a skill assessment or add your skills.",

        total_required_skills: requirements.length,
        total_matching_skills: matchingSkills.length,
        total_missing_skills: missingSkills.length,
        total_skill_gaps: skillGaps.length,

        matching_skills: matchingSkills,
        missing_skills: missingSkills,
        skill_gaps: skillGaps,
        skill_details: skillDetails
    };
};

// Generate recommendations for multiple internships
const generateRecommendations = (
    internships,
    requirements,
    studentSkills
) => {
    const requirementMap = new Map();

    requirements.forEach((requirement) => {
        const internshipId = Number(
            requirement.internship_id
        );

        if (!requirementMap.has(internshipId)) {
            requirementMap.set(internshipId, []);
        }

        requirementMap.get(internshipId).push(requirement);
    });

    const recommendations = internships.map((internship) => {
        const internshipRequirements =
            requirementMap.get(
                Number(internship.internship_id)
            ) || [];

        const match = calculateMatch(
            internshipRequirements,
            studentSkills
        );

        return {
            ...internship,
            ...match
        };
    });

    // Sort from highest to lowest match percentage
    recommendations.sort((a, b) => {
        const scoreA = a.match_percentage ?? -1;
        const scoreB = b.match_percentage ?? -1;

        if (scoreB !== scoreA) {
            return scoreB - scoreA;
        }

        return (
            Number(b.internship_id) -
            Number(a.internship_id)
        );
    });

    let rank = 0;

    return recommendations.map((internship) => ({
        ...internship,
        rank: internship.match_available
            ? ++rank
            : null
    }));
};

module.exports = {
    calculateMatch,
    generateRecommendations,
    getMatchLevel
};