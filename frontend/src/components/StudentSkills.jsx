import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { getToken } from "../services/api";
import "./StudentSkills.css";

const API_URL = "http://localhost:5000/api";

async function skillRequest(path, method = "GET", body) {
    const token = getToken();

    if (!token) {
        throw new Error("Please log in again.");
    }

    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        ...(body ? { body: JSON.stringify(body) } : {})
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

export default function StudentSkills() {
    const [catalog, setCatalog] = useState([]);
    const [assessedSkills, setAssessedSkills] = useState([]);
    const [reportedSkills, setReportedSkills] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const [selectedSkill, setSelectedSkill] = useState("");
    const [proficiency, setProficiency] = useState(50);
    const [editingSkill, setEditingSkill] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const lock = useRef(false);

    const loadSkills = async () => {
        const [profile, skills] = await Promise.all([
            skillRequest("/students/skills"),
            skillRequest("/skills")
        ]);

        setAssessedSkills(profile.assessed_skills || []);
        setReportedSkills(profile.self_reported_skills || []);
        setCatalog(skills.skills || []);
    };

    const refreshSkills = async () => {
        try {
            setLoading(true);
            setError("");
            await loadSkills();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshSkills();
    }, []);

    const availableSkills = catalog.filter(
        (skill) => !reportedSkills.some(
            (item) =>
                Number(item.skill_id) === Number(skill.skill_id)
        )
    );

    const resetForm = () => {
        setShowForm(false);
        setSelectedSkill("");
        setProficiency(50);
        setEditingSkill(null);
    };

    const handleAdd = () => {
        setEditingSkill(null);
        setSelectedSkill("");
        setProficiency(50);
        setMessage("");
        setError("");
        setShowForm(true);
    };

    const handleEdit = (skill) => {
        setEditingSkill(skill);
        setSelectedSkill(String(skill.skill_id));
        setProficiency(Number(skill.proficiency));
        setMessage("");
        setError("");
        setShowForm(true);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (lock.current) return;

        if (!selectedSkill) {
            setError("Please select a skill.");
            return;
        }

        const score = Number(proficiency);

        if (
            !Number.isInteger(score) ||
            score < 0 ||
            score > 100
        ) {
            setError("Proficiency must be between 0 and 100.");
            return;
        }

        lock.current = true;

        try {
            setSaving(true);
            setError("");
            setMessage("");

            if (editingSkill) {
                await skillRequest(
                    `/students/skills/${editingSkill.skill_id}`,
                    "PUT",
                    { proficiency: score }
                );

                setMessage("Skill updated successfully.");
            } else {
                await skillRequest(
                    "/students/skills",
                    "POST",
                    {
                        skill_id: Number(selectedSkill),
                        proficiency: score
                    }
                );

                setMessage("Skill added successfully.");
            }

            resetForm();
            await loadSkills();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
            lock.current = false;
        }
    };

    const handleRemove = async (skill) => {
        if (lock.current) return;

        const confirmed = window.confirm(
            `Remove ${skill.skill_name} from your profile?`
        );

        if (!confirmed) return;

        lock.current = true;

        try {
            setSaving(true);
            setError("");
            setMessage("");

            await skillRequest(
                `/students/skills/${skill.skill_id}`,
                "DELETE"
            );

            if (editingSkill?.skill_id === skill.skill_id) {
                resetForm();
            }

            setMessage("Skill removed successfully.");

            await loadSkills();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
            lock.current = false;
        }
    };

    const getProficiencyLabel = (value) => {
        if (value >= 80) return "Advanced";
        if (value >= 60) return "Proficient";
        if (value >= 40) return "Intermediate";
        return "Beginner";
    };

    const renderSkill = (skill, assessed) => (
        <div className="student-skill-card" key={skill.skill_id}>

            <div className="student-skill-top">
                <div>
                    <h4>{skill.skill_name}</h4>
                    <p>{skill.category}</p>
                </div>

                <span
                    className={`student-skill-source ${
                        assessed ? "assessed" : "reported"
                    }`}
                >
                    {assessed ? "Assessed" : "Self-reported"}
                </span>
            </div>

            <div className="student-skill-score">
                <span>
                    {getProficiencyLabel(skill.proficiency)}
                </span>

                <strong>{skill.proficiency}%</strong>
            </div>

            <div
                className="student-skill-track"
                role="progressbar"
                aria-label={`${skill.skill_name} proficiency`}
                aria-valuenow={Number(skill.proficiency)}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className={`student-skill-fill ${
                        assessed ? "assessed" : "reported"
                    }`}
                    style={{
                        width: `${skill.proficiency}%`
                    }}
                />
            </div>

            {!assessed && (
                <div className="student-skill-actions">
                    <button
                        type="button"
                        className="student-skill-edit"
                        disabled={saving}
                        onClick={() => handleEdit(skill)}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        className="student-skill-remove"
                        disabled={saving}
                        onClick={() => handleRemove(skill)}
                    >
                        Remove
                    </button>
                </div>
            )}

        </div>
    );

    return (
        <section className="sp-card sp-tab-card student-skills">

            <div className="sp-section-heading">
                <div>
                    <h2>Technical Skills</h2>
                    <p className="student-skills-description">
                        Manage your skills and improve your
                        internship recommendations.
                    </p>
                </div>

                <button
                    type="button"
                    className="sp-outline-button"
                    onClick={handleAdd}
                    disabled={loading || saving}
                >
                    + Add Skill
                </button>
            </div>

            {error && (
                <div className="sp-message sp-error" role="alert">
                    {error}

                    <button
                        type="button"
                        className="student-skill-retry"
                        onClick={refreshSkills}
                        disabled={saving || loading}
                    >
                        Refresh Skills
                    </button>
                </div>
            )}

            {message && (
                <div className="sp-message sp-success" role="status">
                    {message}
                </div>
            )}

            {loading ? (
                <p className="sp-empty">Loading your skills...</p>
            ) : (
                <>
                    <div className="student-skills-summary">

                        <div>
                            <span>Assessed Skills</span>
                            <strong>{assessedSkills.length}</strong>
                        </div>

                        <div>
                            <span>Self-reported Skills</span>
                            <strong>{reportedSkills.length}</strong>
                        </div>

                        <div>
                            <span>Total Unique Skills</span>
                            <strong>
                                {
                                    new Set(
                                        [
                                            ...assessedSkills,
                                            ...reportedSkills
                                        ].map(
                                            (skill) => Number(skill.skill_id)
                                        )
                                    ).size
                                }
                            </strong>
                        </div>

                    </div>

                    {showForm && (
                        <form
                            className="student-skill-form"
                            onSubmit={handleSubmit}
                        >
                            <h3>
                                {editingSkill
                                    ? "Edit Skill"
                                    : "Add Technical Skill"}
                            </h3>

                            <label htmlFor="student-skill-select">
                                Select Skill
                            </label>

                            <select
                                id="student-skill-select"
                                value={selectedSkill}
                                onChange={(event) =>
                                    setSelectedSkill(event.target.value)
                                }
                                disabled={Boolean(editingSkill) || saving}
                                required
                            >
                                <option value="">Choose a skill</option>

                                {(editingSkill
                                    ? [editingSkill]
                                    : availableSkills
                                ).map((skill) => (
                                    <option
                                        key={skill.skill_id}
                                        value={skill.skill_id}
                                    >
                                        {skill.skill_name}
                                    </option>
                                ))}
                            </select>

                            <div className="student-skill-range-label">
                                <label htmlFor="student-skill-proficiency">
                                    Your Proficiency
                                </label>

                                <strong>{proficiency}%</strong>
                            </div>

                            <input
                                id="student-skill-proficiency"
                                type="range"
                                min="0"
                                max="100"
                                step="1"
                                value={proficiency}
                                disabled={saving}
                                onChange={(event) =>
                                    setProficiency(
                                        Number(event.target.value)
                                    )
                                }
                            />

                            <div className="student-skill-range-labels">
                                <span>Beginner</span>
                                <span>Intermediate</span>
                                <span>Advanced</span>
                            </div>

                            <p className="student-skills-description">
                                Select a proficiency level that
                                accurately reflects your knowledge.
                            </p>

                            <div className="sp-form-actions">
                                <button
                                    type="submit"
                                    className="sp-primary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingSkill
                                            ? "Update Skill"
                                            : "Add Skill"}
                                </button>

                                <button
                                    type="button"
                                    className="sp-secondary-button"
                                    onClick={resetForm}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="student-skills-section">

                        <div className="student-skills-heading">
                            <h3>Assessed Skills</h3>

                            <Link to="/skill-assessment">
                                Take Assessment
                            </Link>
                        </div>

                        <p className="student-skills-description">
                            Automatically calculated from your
                            latest completed skill assessment.
                        </p>

                        {assessedSkills.length > 0 ? (
                            <div className="student-skills-grid">
                                {assessedSkills.map(
                                    (skill) => renderSkill(skill, true)
                                )}
                            </div>
                        ) : (
                            <div className="student-skills-empty">
                                Complete a skill assessment to
                                discover your technical strengths.
                            </div>
                        )}

                    </div>

                    <div className="student-skills-section">

                        <div className="student-skills-heading">
                            <h3>Self-reported Skills</h3>
                        </div>

                        <p className="student-skills-description">
                            Skills you have added based on your
                            own knowledge and experience.
                        </p>

                        {reportedSkills.length > 0 ? (
                            <div className="student-skills-grid">
                                {reportedSkills.map(
                                    (skill) => renderSkill(skill, false)
                                )}
                            </div>
                        ) : (
                            <div className="student-skills-empty">
                                You have not added any skills yet.
                            </div>
                        )}

                    </div>

                    <div className="student-skills-notice">
                        <div>
                            <h3>Find your best internship matches</h3>

                            <p>
                                Your skill profile helps SkillSync
                                recommend relevant internships.
                                Assessment scores take priority
                                over self-reported scores for
                                the same skill.
                            </p>
                        </div>

                        <Link to="/recommendations">
                            View Recommendations
                        </Link>
                    </div>
                </>
            )}

        </section>
    );
}