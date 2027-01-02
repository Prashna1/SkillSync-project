import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getToken } from "../services/api";
import "./InternshipSkillMatch.css";

const API_URL = "http://localhost:5000/api";

const importanceLabels = {
  1: "Low",
  2: "Minor",
  3: "Medium",
  4: "High",
  5: "Essential",
};

async function fetchData(path, signal) {
  const token = getToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    signal,
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Unable to load skill information."
    );
  }

  return data;
}

function getMatchClass(score) {
  if (score === null || score === undefined) {
    return "unavailable";
  }

  if (score >= 80) return "strong";
  if (score >= 60) return "good";
  if (score >= 40) return "moderate";

  return "low";
}

export default function InternshipSkillMatch({
  internshipId,
  role,
}) {
  const [requirements, setRequirements] = useState([]);
  const [analysis, setAnalysis] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [matchError, setMatchError] = useState("");

  const [showAnalysis, setShowAnalysis] =
    useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadSkills = async () => {
      setLoading(true);
      setError("");
      setMatchError("");
      setRequirements([]);
      setAnalysis(null);
      setShowAnalysis(false);

      try {
        const data = await fetchData(
          `/internships/${internshipId}/skills`,
          controller.signal
        );

        if (controller.signal.aborted) return;

        setRequirements(data.skills || []);

        if (role === "Student") {
          try {
            const matchData = await fetchData(
              `/matching/${internshipId}/gaps`,
              controller.signal
            );

            if (!controller.signal.aborted) {
              setAnalysis(matchData);
            }
          } catch (err) {
            if (!controller.signal.aborted) {
              setMatchError(err.message);
            }
          }
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    if (internshipId && role) {
      loadSkills();
    }

    return () => controller.abort();
  }, [internshipId, role, refreshKey]);

  const matchPercentage =
    analysis?.match_percentage ?? null;

  const skillDetails =
    analysis?.skill_details || [];

  const suggestions =
    analysis?.learning_suggestions || [];

  const renderProgress = (
    value,
    colorClass = "required"
  ) => (
    <div
      className="ism-progress-track"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Number(value)}
      aria-label="Skill proficiency"
    >
      <div
        className={`ism-progress-fill ${colorClass}`}
        style={{
          width: `${Math.min(
            100,
            Math.max(0, Number(value))
          )}%`,
        }}
      />
    </div>
  );

  if (loading) {
    return (
      <section className="ism-section">
        <h2>Skill Requirements</h2>

        <div className="ism-state">
          Loading skill requirements...
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="ism-section">
        <h2>Skill Requirements</h2>

        <div className="ism-error" role="alert">
          {error}

          <button
            type="button"
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="ism-section">
      {/* SECTION HEADER */}

      <div className="ism-heading">
        <div>
          <span className="ism-eyebrow">
            SKILL-BASED MATCHING
          </span>

          <h2>Internship Skill Requirements</h2>

          <p>
            Explore the skills and proficiency levels
            required for this opportunity.
          </p>
        </div>

        <span className="ism-count">
          {requirements.length} Skills
        </span>
      </div>

      {/* PERSONALIZED MATCH SCORE */}

      {role === "Student" && analysis && (
        <div className="ism-match-card">
          <div className="ism-match-header">
            <div>
              <span className="ism-eyebrow">
                PERSONALIZED COMPATIBILITY
              </span>

              <h3>Your Internship Match</h3>

              <p>
                Based on your assessed and
                self-reported skills.
              </p>
            </div>

            <div
              className={`ism-match-score ${getMatchClass(
                matchPercentage
              )}`}
            >
              <strong>
                {matchPercentage !== null
                  ? `${matchPercentage}%`
                  : "N/A"}
              </strong>

              <span>
                {analysis.match_level || "Unavailable"}
              </span>
            </div>
          </div>

          {matchPercentage !== null ? (
            <>
              {renderProgress(
                matchPercentage,
                getMatchClass(matchPercentage)
              )}

              <div className="ism-summary-grid">
                <div>
                  <strong>
                    {analysis.total_matching_skills ??
                      analysis.matching_skills?.length ??
                      0}
                  </strong>

                  <span>Matching Skills</span>
                </div>

                <div>
                  <strong>
                    {analysis.total_missing_skills ??
                      analysis.missing_skills?.length ??
                      0}
                  </strong>

                  <span>Missing Skills</span>
                </div>

                <div>
                  <strong>
                    {analysis.total_skill_gaps ??
                      analysis.skill_gaps?.length ??
                      0}
                  </strong>

                  <span>Skill Gaps</span>
                </div>
              </div>
            </>
          ) : (
            <div className="ism-notice">
              <p>
                {analysis.message ||
                  "A match score is not available yet."}
              </p>

              {requirements.length > 0 && (
                <div className="ism-links">
                  <Link to="/skill-assessment">
                    Take Skill Assessment
                  </Link>

                  <Link to="/profile">
                    Update My Skills
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {matchError && (
        <div className="ism-error" role="alert">
          <p>
            Unable to load your personalized match:
            {" "}{matchError}
          </p>

          <button
            type="button"
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
          >
            Retry
          </button>
        </div>
      )}

      {/* STRUCTURED REQUIREMENTS */}

      {requirements.length === 0 ? (
        <div className="ism-state">
          <h3>No structured requirements available</h3>

          <p>
            The administrator has not configured
            skill requirements for this internship.
          </p>
        </div>
      ) : (
        <div className="ism-requirements-grid">
          {requirements.map((skill) => (
            <article
              className="ism-skill-card"
              key={skill.skill_id}
            >
              <div className="ism-skill-header">
                <div>
                  <h3>{skill.skill_name}</h3>

                  <span className="ism-category">
                    {skill.category}
                  </span>
                </div>

                <span className="ism-importance">
                  {importanceLabels[
                    skill.importance_weight
                  ] || "Not specified"}
                </span>
              </div>

              <div className="ism-progress-label">
                <span>Required Proficiency</span>

                <strong>
                  {skill.required_proficiency}%
                </strong>
              </div>

              {renderProgress(
                skill.required_proficiency
              )}

              <p className="ism-weight">
                Importance Weight:{" "}
                {skill.importance_weight}/5
              </p>
            </article>
          ))}
        </div>
      )}

      {/* SKILL GAP ANALYSIS */}

      {role === "Student" &&
        analysis &&
        skillDetails.length > 0 && (
          <div className="ism-analysis">
            <button
              type="button"
              className="ism-analysis-button"
              aria-expanded={showAnalysis}
              onClick={() =>
                setShowAnalysis((previous) => !previous)
              }
            >
              {showAnalysis
                ? "Hide Skill Gap Analysis"
                : "View Skill Gap Analysis"}
            </button>

            {showAnalysis && (
              <div className="ism-analysis-content">
                <h3>Your Skill Comparison</h3>

                <p className="ism-muted">
                  Compare your current proficiency
                  against the internship requirements.
                </p>

                {skillDetails.map((skill) => {
                  const statusClass =
                    skill.status === "Matched"
                      ? "matched"
                      : skill.status === "Missing"
                        ? "missing"
                        : "improvement";

                  return (
                    <article
                      className="ism-comparison-card"
                      key={skill.skill_id}
                    >
                      <div className="ism-skill-header">
                        <h3>{skill.skill_name}</h3>

                        <span
                          className={`ism-status ${statusClass}`}
                        >
                          {skill.status}
                        </span>
                      </div>

                      <div className="ism-progress-label">
                        <span>Required</span>

                        <strong>
                          {skill.required_proficiency}%
                        </strong>
                      </div>

                      {renderProgress(
                        skill.required_proficiency
                      )}

                      <div className="ism-progress-label">
                        <span>Your Proficiency</span>

                        <strong>
                          {skill.student_proficiency != null
                            ? `${skill.student_proficiency}%`
                            : "Not available"}
                        </strong>
                      </div>

                      {skill.student_proficiency != null &&
                        renderProgress(
                          skill.student_proficiency,
                          statusClass
                        )}

                      <div className="ism-comparison-footer">
                        <span>
                          Source: {skill.source}
                        </span>

                        {skill.proficiency_gap != null &&
                          skill.proficiency_gap > 0 && (
                            <span>
                              Gap:{" "}
                              {skill.proficiency_gap}{" "}
                              percentage points
                            </span>
                          )}
                      </div>
                    </article>
                  );
                })}

                {/* LEARNING SUGGESTIONS */}

                {suggestions.length > 0 && (
                  <div className="ism-learning">
                    <h3>Recommended Learning Areas</h3>

                    <p className="ism-muted">
                      Focus on these skills to improve
                      your compatibility.
                    </p>

                    {suggestions.map((item) => (
                      <div
                        className="ism-learning-card"
                        key={item.skill_id}
                      >
                        <div className="ism-skill-header">
                          <h4>{item.skill_name}</h4>

                          <span className="ism-importance">
                            {item.priority} Priority
                          </span>
                        </div>

                        <p>{item.suggestion}</p>

                        <small>
                          Target Proficiency:{" "}
                          {item.target_proficiency}%
                        </small>
                      </div>
                    ))}
                  </div>
                )}

                <div className="ism-links">
                  <Link to="/skill-assessment">
                    Improve Assessed Skills
                  </Link>

                  <Link to="/profile">
                    Manage My Skills
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

      {role === "Student" && (
        <p className="ism-disclaimer">
          Match scores indicate skill compatibility,
          not the probability of being hired.
          Self-reported skills are not independently
          verified.
        </p>
      )}
    </section>
  );
}