import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getToken } from "../services/api";
import "./DashboardRecommendations.css";

const API_URL = "http://localhost:5000/api";

function getMatchClass(score) {
  if (score >= 80) return "strong";
  if (score >= 60) return "good";
  if (score >= 40) return "moderate";
  return "low";
}

export default function DashboardRecommendations() {
  const [recommendations, setRecommendations] =
    useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [hasSkillProfile, setHasSkillProfile] =
    useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadRecommendations = async () => {
      try {
        setLoading(true);
        setError("");

        const token = getToken();

        if (!token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch(
          `${API_URL}/matching/recommendations`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ||
              "Unable to load recommendations."
          );
        }

        if (!Array.isArray(data.recommendations)) {
          throw new Error(
            "Invalid recommendation response."
          );
        }

        if (controller.signal.aborted) return;

        setHasSkillProfile(
          Boolean(
            data.has_assessed_skills ||
              Number(data.total_self_reported_skills) > 0
          )
        );

        const topRecommendations =
          data.recommendations
            .filter(
              (item) =>
                item.match_available &&
                item.match_percentage != null &&
                Number.isFinite(
                  Number(item.match_percentage)
                )
            )
            .sort(
              (a, b) =>
                Number(b.match_percentage) -
                Number(a.match_percentage)
            )
            .slice(0, 3);

        setRecommendations(topRecommendations);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.message ||
              "Unable to load recommendations."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadRecommendations();

    return () => controller.abort();
  }, [refreshKey]);

  return (
    <section className="dr-section">
      {/* SECTION HEADING */}

      <div className="dr-heading">
        <div>
          <span className="dr-eyebrow">
            PERSONALIZED FOR YOU
          </span>

          <h2>Recommended Internships</h2>

          <p>
            Discover opportunities that match
            your current skills.
          </p>
        </div>

        <Link
          to="/recommendations"
          className="dr-view-all"
        >
          View All

          <svg viewBox="0 0 24 24">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </Link>
      </div>

      {/* LOADING STATE */}

      {loading ? (
        <div className="dr-state">
          <div className="dr-spinner"></div>

          <p>Finding your best internship matches...</p>
        </div>
      ) : error ? (
        /* ERROR STATE */

        <div className="dr-state dr-error">
          <h3>Unable to load recommendations</h3>

          <p>{error}</p>

          <button
            type="button"
            className="dr-primary-button"
            onClick={() =>
              setRefreshKey((previous) => previous + 1)
            }
          >
            Try Again
          </button>
        </div>
      ) : recommendations.length === 0 ? (
        /* EMPTY STATE */

        <div className="dr-state">
          <div className="dr-empty-icon">
            <svg viewBox="0 0 24 24">
              <rect
                x="3"
                y="7"
                width="18"
                height="14"
                rx="2"
              />

              <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" />
            </svg>
          </div>

          <h3>
            {hasSkillProfile
              ? "No personalized matches available"
              : "Discover Your Internship Matches"}
          </h3>

          <p>
            {hasSkillProfile
              ? "There are currently no active internships with available match scores. Explore all opportunities."
              : "Complete a skill assessment or add your skills to receive personalized internship recommendations."}
          </p>

          <div className="dr-empty-actions">
            {hasSkillProfile ? (
              <Link
                to="/internships"
                className="dr-primary-button"
              >
                Explore Internships
              </Link>
            ) : (
              <>
                <Link
                  to="/skill-assessment"
                  className="dr-primary-button"
                >
                  Take Assessment
                </Link>

                <Link
                  to="/profile"
                  className="dr-secondary-button"
                >
                  Add My Skills
                </Link>
              </>
            )}
          </div>
        </div>
      ) : (
        /* RECOMMENDATION CARDS */

        <div className="dr-list">
          {recommendations.map((internship, index) => {
            const score = Math.max(
              0,
              Math.min(
                100,
                Number(internship.match_percentage)
              )
            );

            const matchClass = getMatchClass(score);

            return (
              <article
                className="dr-card"
                key={internship.internship_id}
              >
                <div className="dr-card-header">
                  <div className="dr-company-logo">
                    {internship.company_name
                      ?.charAt(0)
                      .toUpperCase() || "C"}
                  </div>

                  <div className="dr-job-info">
                    <span className="dr-rank">
                      MATCH #{index + 1}
                    </span>

                    <h3>{internship.title}</h3>

                    <p>{internship.company_name}</p>

                    <div className="dr-job-meta">
                      <span>
                        {internship.location ||
                          "Location not specified"}
                      </span>

                      <span>
                        {internship.internship_type ||
                          "Internship"}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`dr-match-score ${matchClass}`}
                  >
                    <strong>{score}%</strong>

                    <span>Skill Match</span>
                  </div>
                </div>

                <div
                  className="dr-progress-track"
                  role="progressbar"
                  aria-label={`${internship.title} skill match`}
                  aria-valuenow={score}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`dr-progress-fill ${matchClass}`}
                    style={{
                      width: `${score}%`,
                    }}
                  />
                </div>

                <div className="dr-card-footer">
                  <span
                    className={`dr-match-label ${matchClass}`}
                  >
                    {internship.match_level}
                  </span>

                  <Link
                    to={`/internships/${internship.internship_id}`}
                    className="dr-details-link"
                  >
                    View Details

                    <svg viewBox="0 0 24 24">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!loading &&
        !error &&
        recommendations.length > 0 && (
          <div className="dr-bottom">
            <p>
              Recommendations are based on your assessed
              and self-reported skills. Match scores do
              not guarantee selection.
            </p>

            <button
              type="button"
              className="dr-refresh"
              onClick={() =>
                setRefreshKey((previous) => previous + 1)
              }
            >
              Refresh Recommendations
            </button>
          </div>
        )}
    </section>
  );
}