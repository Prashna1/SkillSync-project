const { test } = require("node:test");
const assert = require("node:assert/strict");

const {
    calculateMatch,
    generateRecommendations,
    getMatchLevel
} = require("../src/service/matchingService");

// Sample internship requirements
const requirements = [
    {
        internship_id: 1,
        skill_id: 53,
        skill_name: "HTML & CSS",
        required_proficiency: 75,
        importance_weight: 5
    },
    {
        internship_id: 1,
        skill_id: 54,
        skill_name: "JavaScript",
        required_proficiency: 75,
        importance_weight: 5
    },
    {
        internship_id: 1,
        skill_id: 55,
        skill_name: "React",
        required_proficiency: 50,
        importance_weight: 4
    }
];

const createSkill = (skillId, proficiency) => ({
    skill_id: skillId,
    proficiency,
    source: "Assessment"
});

// Test 1: Perfect match
test("Returns 100% when all requirements are met", () => {
    const skills = [
        createSkill(53, 75),
        createSkill(54, 75),
        createSkill(55, 50)
    ];

    const result = calculateMatch(requirements, skills);

    assert.equal(result.match_percentage, 100);
    assert.equal(result.match_level, "Strong Match");
    assert.equal(result.matching_skills.length, 3);
});

// Test 2: Weighted partial match
test("Calculates weighted match percentage correctly", () => {
    const skills = [
        createSkill(53, 75),
        createSkill(54, 50),
        createSkill(55, 25)
    ];

    const result = calculateMatch(requirements, skills);

    assert.equal(result.match_percentage, 73.81);
    assert.equal(result.match_level, "Good Match");
});

// Test 3: Maximum score
test("Match percentage cannot exceed 100%", () => {
    const skills = [
        createSkill(53, 100),
        createSkill(54, 100),
        createSkill(55, 100)
    ];

    const result = calculateMatch(requirements, skills);

    assert.equal(result.match_percentage, 100);
});

// Test 4: Missing skills
test("Identifies missing skills correctly", () => {
    const skills = [
        createSkill(53, 75)
    ];

    const result = calculateMatch(requirements, skills);

    assert.equal(result.missing_skills.length, 2);
    assert.equal(result.match_percentage, 35.71);
    assert.equal(result.missing_skills[0].student_proficiency, null);
});

// Test 5: Skill gaps
test("Calculates individual proficiency gaps", () => {
    const skills = [
        createSkill(53, 50),
        createSkill(54, 75),
        createSkill(55, 25)
    ];

    const result = calculateMatch(requirements, skills);

    assert.equal(result.skill_gaps.length, 2);

    const htmlGap = result.skill_gaps.find(
        (skill) => skill.skill_id === 53
    );

    assert.equal(htmlGap.proficiency_gap, 25);
});

// Test 6: Empty student skill profile
test("Returns unavailable match for empty student profile", () => {
    const result = calculateMatch(requirements, []);

    assert.equal(result.match_available, false);
    assert.equal(result.match_percentage, null);
    assert.equal(result.match_level, "Unavailable");
});

// Test 7: No internship requirements
test("Returns unavailable match without requirements", () => {
    const result = calculateMatch(
        [],
        [createSkill(53, 75)]
    );

    assert.equal(result.match_available, false);
    assert.equal(result.match_percentage, null);
});

// Test 8: Zero proficiency
test("Returns 0% for zero proficiency in required skills", () => {
    const skills = [
        createSkill(53, 0),
        createSkill(54, 0),
        createSkill(55, 0)
    ];

    const result = calculateMatch(requirements, skills);

    assert.equal(result.match_percentage, 0);
    assert.equal(result.match_level, "Low Match");
    assert.equal(result.missing_skills.length, 0);
});

// Test 9: Match classifications
test("Returns correct match classifications", () => {
    assert.equal(getMatchLevel(100), "Strong Match");
    assert.equal(getMatchLevel(80), "Strong Match");
    assert.equal(getMatchLevel(79.99), "Good Match");
    assert.equal(getMatchLevel(60), "Good Match");
    assert.equal(getMatchLevel(59.99), "Moderate Match");
    assert.equal(getMatchLevel(40), "Moderate Match");
    assert.equal(getMatchLevel(39.99), "Low Match");
    assert.equal(getMatchLevel(0), "Low Match");
    assert.equal(getMatchLevel(null), "Unavailable");
});

// Test 10: Recommendation ranking
test("Ranks internships from highest to lowest match", () => {
    const internships = [
        {
            internship_id: 1,
            title: "Frontend Developer Intern"
        },
        {
            internship_id: 2,
            title: "Python Developer Intern"
        },
        {
            internship_id: 3,
            title: "Design Intern"
        }
    ];

    const allRequirements = [
        ...requirements,
        {
            internship_id: 2,
            skill_id: 1,
            skill_name: "Python",
            required_proficiency: 75,
            importance_weight: 5
        }
    ];

    const skills = [
        createSkill(53, 75),
        createSkill(54, 75),
        createSkill(55, 50),
        createSkill(1, 25)
    ];

    const results = generateRecommendations(
        internships,
        allRequirements,
        skills
    );

    assert.equal(results[0].internship_id, 1);
    assert.equal(results[0].rank, 1);
    assert.equal(results[0].match_percentage, 100);

    assert.equal(results[1].internship_id, 2);
    assert.equal(results[1].rank, 2);
    assert.equal(results[1].match_percentage, 33.33);

    assert.equal(results[2].internship_id, 3);
    assert.equal(results[2].rank, null);
    assert.equal(results[2].match_percentage, null);
});