import StudentSidebar from "../components/StudentSidebar";
import DashboardRecommendations from "../components/DashboardRecommendations";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getStudentProfile,
  getToken,
  clearToken,
} from "../services/api";

import "./Dashboard.css";

function DashboardPage() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [attempts, setAttempts] = useState([]);
  const [assessmentLoading, setAssessmentLoading] =
    useState(true);
  const [assessmentError, setAssessmentError] =
    useState("");

  // LOAD STUDENT PROFILE AND ASSESSMENT HISTORY

  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      try {
        const response = await getStudentProfile();

        if (!active) return;

        if (response.success && response.student) {
          if (response.student.role === "Admin") {
            navigate("/admin", { replace: true });
            return;
          }

          setStudent(response.student);
        } else {
          setError("Unable to load student details.");
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load dashboard."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const fetchAssessmentHistory = async () => {
      try {
        const token = getToken();

        const response = await fetch(
          "http://localhost:5000/api/quiz/history",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ||
              "Unable to load assessment history."
          );
        }

        if (active) {
          setAttempts(
            Array.isArray(data.attempts)
              ? data.attempts
              : []
          );
        }
      } catch (err) {
        if (active) {
          setAssessmentError(err.message);
        }
      } finally {
        if (active) setAssessmentLoading(false);
      }
    };

    if (!getToken()) {
      navigate("/login", { replace: true });
      return;
    }

    fetchProfile();
    fetchAssessmentHistory();

    return () => {
      active = false;
    };
  }, [navigate]);

  // LOGOUT

  const handleLogout = () => {
    clearToken();
    navigate("/login", { replace: true });
  };

  // SEARCH INTERNSHIPS

  const handleSearch = (event) => {
    event.preventDefault();

    const query = search.trim();

    navigate(
      query
        ? `/internships?search=${encodeURIComponent(query)}`
        : "/internships"
    );
  };

  // ASSESSMENT ANALYTICS

  const normalizePercentage = (value) => {
    const number = Number(value);

    return Number.isFinite(number)
      ? Math.max(0, Math.min(100, number))
      : 0;
  };

  const totalAttempts = attempts.length;

  const latestAttempt =
    totalAttempts > 0 ? attempts[0] : null;

  const latestScore = latestAttempt
    ? normalizePercentage(latestAttempt.percentage)
    : 0;

  const bestScore =
    totalAttempts > 0
      ? Math.max(
          ...attempts.map((attempt) =>
            normalizePercentage(attempt.percentage)
          )
        )
      : 0;

  let categoryScores =
    latestAttempt?.category_scores || {};

  if (typeof categoryScores === "string") {
    try {
      categoryScores =
        JSON.parse(categoryScores) || {};
    } catch {
      categoryScores = {};
    }
  }

  const categories = Object.entries(
    categoryScores
  ).map(([name, data]) => ({
    name,
    correct: Number(data.correct || 0),
    total: Number(data.total || 0),
    percentage: normalizePercentage(
      data.percentage ??
        (data.total > 0
          ? (data.correct / data.total) * 100
          : 0)
    ),
  }));

  // STUDENT INFORMATION

  const joinedDate = student?.created_at
    ? new Date(
        student.created_at
      ).toLocaleDateString()
    : "Not available";

  const profilePictureUrl =
    student?.profile_picture
      ? student.profile_picture.startsWith("http")
        ? student.profile_picture
        : `http://localhost:5000${student.profile_picture}`
      : null;

  const profileFields = student
    ? [
        student.name,
        student.email,
        student.profile_picture,
      ]
    : [];

  const profileCompletion = student
    ? Math.round(
        (profileFields.filter(Boolean).length /
          profileFields.length) *
          100
      )
    : 0;

  // SVG ICONS

  const icons = {
    profile: (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c.5-4 3.5-6 8-6s7.5 2 8 6" />
      </svg>
    ),

    assessment: (
      <svg viewBox="0 0 24 24">
        <rect
          x="5"
          y="3"
          width="14"
          height="18"
          rx="2"
        />
        <path d="M9 8h6M9 12h6M9 16h3" />
      </svg>
    ),

    search: (
      <svg viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="7" />
        <path d="m16 16 5 5" />
      </svg>
    ),

    briefcase: (
      <svg viewBox="0 0 24 24">
        <rect
          x="3"
          y="7"
          width="18"
          height="14"
          rx="2"
        />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
      </svg>
    ),

    chart: (
      <svg viewBox="0 0 24 24">
        <path d="M4 19V5M4 19h17" />
        <rect
          x="7"
          y="11"
          width="3"
          height="6"
          rx="1"
        />
        <rect
          x="13"
          y="7"
          width="3"
          height="10"
          rx="1"
        />
        <rect
          x="19"
          y="3"
          width="3"
          height="14"
          rx="1"
        />
      </svg>
    ),

    arrow: (
      <svg viewBox="0 0 24 24">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    ),
  };

  // LOADING STATE

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-loader"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  // ERROR STATE

  if (error || !student) {
    return (
      <div className="dashboard-error">
        <h2>Unable to load dashboard</h2>

        <p>
          {error ||
            "Please log in again to continue."}
        </p>

        <button onClick={() => navigate("/login")}>
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="ss-dashboard-layout">
      <StudentSidebar />

      <div className="ss-dashboard-main">
        {/* TOP BAR */}

        <header className="ss-dashboard-topbar">
          <form
            className="ss-search-box"
            onSubmit={handleSearch}
          >
            {icons.search}

            <input
              type="search"
              placeholder="Search internships..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              aria-label="Search internships"
            />

            <button type="submit">Search</button>
          </form>
        </header>

        <div className="ss-dashboard-content">
          {/* WELCOME SECTION */}

          <section className="ss-welcome-section">
            <div>
              <span className="ss-welcome-label">
                STUDENT DASHBOARD
              </span>

              <h1>
                Welcome back, {student.name}!
              </h1>

              <p>
                Keep building your skills and
                explore new opportunities.
              </p>
            </div>

            <button
              className="ss-welcome-button"
              onClick={() =>
                navigate("/internships")
              }
            >
              Explore Internships
              {icons.arrow}
            </button>
          </section>

          {/* OVERVIEW CARDS */}

          <section className="ss-overview-grid">
            {/* PROFILE CARD */}

            <article className="ss-overview-card">
              <div className="ss-card-top">
                <div className="ss-overview-icon profile-icon">
                  {icons.profile}
                </div>

                <span className="ss-card-number">
                  {profileCompletion}%
                </span>
              </div>

              <h3>Your Profile</h3>

              <p>
                Complete your profile to help
                employers learn more about you.
              </p>

              <div className="ss-progress-track">
                <div
                  className="ss-progress-fill profile-progress"
                  style={{
                    width: `${profileCompletion}%`,
                  }}
                />
              </div>

              <button
                className="ss-card-link"
                onClick={() =>
                  navigate("/profile")
                }
              >
                {profileCompletion === 100
                  ? "View Profile"
                  : "Complete Profile"}

                {icons.arrow}
              </button>
            </article>

            {/* ASSESSMENT CARD */}

            <article className="ss-overview-card">
              <div className="ss-card-top">
                <div className="ss-overview-icon assessment-icon">
                  {icons.assessment}
                </div>

                <span className="ss-card-number">
                  {assessmentLoading ||
                  assessmentError
                    ? "-"
                    : totalAttempts}
                </span>
              </div>

              <h3>Skill Assessments</h3>

              {assessmentLoading ? (
                <p>Loading assessment data...</p>
              ) : assessmentError ? (
                <p>
                  Assessment data is temporarily
                  unavailable.
                </p>
              ) : latestAttempt ? (
                <>
                  <p>
                    Latest score:{" "}
                    <strong>
                      {latestScore}%
                    </strong>
                    {" | "}
                    Best score:{" "}
                    <strong>
                      {bestScore}%
                    </strong>
                  </p>

                  <div className="ss-progress-track">
                    <div
                      className="ss-progress-fill profile-progress"
                      style={{
                        width: `${latestScore}%`,
                      }}
                    />
                  </div>
                </>
              ) : (
                <p>
                  Take your first assessment to
                  discover your technical skills.
                </p>
              )}

              <div className="ss-card-spacer" />

              <button
                className="ss-card-link"
                onClick={() =>
                  navigate(
                    latestAttempt
                      ? "/skill-assessment?tab=results"
                      : "/skill-assessment"
                  )
                }
              >
                {latestAttempt
                  ? "View Assessment Results"
                  : "Start Assessment"}

                {icons.arrow}
              </button>
            </article>

            {/* RECOMMENDATIONS CARD */}

            <article className="ss-overview-card">
              <div className="ss-card-top">
                <div className="ss-overview-icon internship-icon">
                  {icons.briefcase}
                </div>
              </div>

              <h3>Recommended Internships</h3>

              <p>
                Discover personalized internship
                opportunities based on your
                assessed and self-reported skills.
              </p>

              <div className="ss-card-spacer" />

              <button
                className="ss-card-link"
                onClick={() =>
                  navigate("/recommendations")
                }
              >
                View My Recommendations
                {icons.arrow}
              </button>
            </article>
          </section>

          {/* TOP PERSONALIZED RECOMMENDATIONS */}

          <DashboardRecommendations />

          {/* SKILL OVERVIEW */}

          <section className="ss-skill-section">
            <div className="ss-section-heading">
              <div>
                <span className="ss-section-eyebrow">
                  YOUR DEVELOPMENT
                </span>

                <h2>Your Skill Overview</h2>

                <p>
                  Track your performance and
                  career readiness.
                </p>
              </div>

              <button
                className="ss-view-details"
                onClick={() =>
                  navigate(
                    "/skill-assessment?tab=results"
                  )
                }
              >
                View History {icons.arrow}
              </button>
            </div>

            {assessmentLoading ? (
              <div className="ss-skill-empty">
                <p>
                  Loading your assessment
                  performance...
                </p>
              </div>
            ) : assessmentError ? (
              <div className="ss-skill-empty">
                <p>{assessmentError}</p>
              </div>
            ) : latestAttempt ? (
              <div className="sa-overview">
                {/* ASSESSMENT SUMMARY */}

                <div className="sa-summary-grid">
                  <article className="sa-summary-card">
                    <div className="sa-summary-icon">
                      {icons.assessment}
                    </div>

                    <strong>
                      {totalAttempts}
                    </strong>

                    <span>Total Attempts</span>
                  </article>

                  <article className="sa-summary-card">
                    <div className="sa-summary-icon">
                      {icons.chart}
                    </div>

                    <strong>
                      {latestScore}%
                    </strong>

                    <span>Latest Score</span>
                  </article>

                  <article className="sa-summary-card">
                    <div className="sa-summary-icon">
                      <svg viewBox="0 0 24 24">
                        <path d="M8 21h8M12 17v4M7 3h10v7a5 5 0 0 1-10 0V3Z" />
                        <path d="M7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4" />
                      </svg>
                    </div>

                    <strong>{bestScore}%</strong>

                    <span>Best Score</span>
                  </article>
                </div>

                {/* ASSESSMENT PERFORMANCE */}

                <div className="sa-performance-grid">
                  <article className="sa-score-card">
                    <h3>Latest Performance</h3>

                    <p>
                      Your overall assessment score
                    </p>

                    <div
                      className="sa-score-ring"
                      style={{
                        "--sa-score": `${latestScore}%`,
                      }}
                    >
                      <div className="sa-score-center">
                        <strong>
                          {latestScore}%
                        </strong>

                        <span>Overall Score</span>
                      </div>
                    </div>

                    <div className="sa-score-description">
                      <strong>
                        {
                          latestAttempt.correct_answers
                        }{" "}
                        of{" "}
                        {Number(
                          latestAttempt.correct_answers ||
                            0
                        ) +
                          Number(
                            latestAttempt.incorrect_answers ||
                              0
                          )}
                      </strong>

                      <span>Correct Answers</span>
                    </div>

                    <span className="sa-attempt-label">
                      Assessment #
                      {latestAttempt.attempt_id}
                    </span>

                    <button
                      className="sa-report-button"
                      onClick={() =>
                        navigate(
                          `/skill-assessment/result/${latestAttempt.attempt_id}`
                        )
                      }
                    >
                      View Full Report
                      {icons.arrow}
                    </button>
                  </article>

                  {/* CATEGORY BREAKDOWN */}

                  <article className="sa-breakdown-card">
                    <h3>
                      Technical Skill Breakdown
                    </h3>

                    <p>
                      Performance across assessment
                      categories
                    </p>

                    {categories.length === 0 && (
                      <p>
                        No category scores available.
                      </p>
                    )}

                    {categories.map((category) => (
                      <div
                        className="sa-skill-item"
                        key={category.name}
                      >
                        <div className="sa-skill-heading">
                          <span>
                            {category.name}
                          </span>

                          <strong>
                            {category.percentage.toFixed(
                              0
                            )}
                            %
                          </strong>
                        </div>

                        <div
                          className="sa-progress-track"
                          role="progressbar"
                          aria-label={category.name}
                          aria-valuenow={
                            category.percentage
                          }
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className="sa-progress-fill"
                            style={{
                              width: `${category.percentage}%`,
                            }}
                          />
                        </div>

                        <small>
                          {category.correct} of{" "}
                          {category.total} correct
                        </small>
                      </div>
                    ))}
                  </article>
                </div>

                {/* IMPROVEMENT SUGGESTIONS */}

                <article className="sa-improvement-card">
                  <div className="sa-improvement-icon">
                    <svg viewBox="0 0 24 24">
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                      />

                      <circle
                        cx="12"
                        cy="12"
                        r="5"
                      />

                      <circle
                        cx="12"
                        cy="12"
                        r="1"
                      />
                    </svg>
                  </div>

                  <div className="sa-improvement-content">
                    <h3>
                      Keep Building Your Skills
                    </h3>

                    <p>
                      {categories.length === 0
                        ? "Complete another assessment to discover your skill improvement areas."
                        : categories.some(
                            (category) =>
                              category.percentage < 60
                          )
                        ? `Focus on ${categories
                            .filter(
                              (category) =>
                                category.percentage <
                                60
                            )
                            .sort(
                              (a, b) =>
                                a.percentage -
                                b.percentage
                            )
                            .slice(0, 3)
                            .map(
                              (category) =>
                                category.name
                            )
                            .join(
                              ", "
                            )} before your next assessment.`
                        : "Great progress! Continue practising to strengthen your technical knowledge."}
                    </p>

                    <div className="sa-actions">
                      <button
                        className="sa-primary-button"
                        onClick={() =>
                          navigate(
                            "/skill-assessment"
                          )
                        }
                      >
                        Retake Assessment
                      </button>

                      <button
                        className="sa-secondary-button"
                        onClick={() =>
                          navigate(
                            "/skill-assessment?tab=results"
                          )
                        }
                      >
                        View History
                      </button>
                    </div>
                  </div>
                </article>
              </div>
            ) : (
              /* NO ASSESSMENT STATE */

              <div className="ss-skill-empty">
                <div className="ss-skill-empty-icon">
                  {icons.chart}
                </div>

                <div>
                  <h3>
                    Discover Your Technical Skills
                  </h3>

                  <p>
                    Complete your first assessment
                    to unlock your personalized
                    skill performance dashboard.
                  </p>
                </div>

                <button
                  onClick={() =>
                    navigate("/skill-assessment")
                  }
                >
                  Take Assessment
                </button>
              </div>
            )}
          </section>

          {/* STUDENT INFORMATION */}

          <section className="ss-student-information">
            <div className="ss-section-heading">
              <div>
                <span className="ss-section-eyebrow">
                  ACCOUNT DETAILS
                </span>

                <h2>Student Information</h2>

                <p>
                  Your personal account information.
                </p>
              </div>
            </div>

            <div className="ss-student-card">
              <div className="ss-student-avatar">
                {profilePictureUrl ? (
                  <img
                    src={profilePictureUrl}
                    alt="Student profile"
                  />
                ) : (
                  <span>
                    {student.name
                      ?.charAt(0)
                      .toUpperCase()}
                  </span>
                )}
              </div>

              <div className="ss-student-details">
                <h3>{student.name}</h3>

                <span className="ss-student-role">
                  {student.role || "Student"}
                </span>

                <div className="ss-student-meta">
                  <span>
                    Student ID:{" "}
                    {student.student_id}
                  </span>

                  <span>
                    Joined: {joinedDate}
                  </span>
                </div>

                <div className="ss-student-info-grid">
                  <div>
                    <span>Email Address</span>
                    <strong>
                      {student.email}
                    </strong>
                  </div>

                  <div>
                    <span>Student Role</span>

                    <strong>
                      {student.role || "Student"}
                    </strong>
                  </div>

                  <div>
                    <span>Account Created</span>

                    <strong>{joinedDate}</strong>
                  </div>
                </div>

                <div className="ss-student-actions">
                  <button
                    className="ss-profile-button"
                    onClick={() =>
                      navigate("/profile")
                    }
                  >
                    View Profile
                  </button>

                  <button
                    className="ss-logout-button"
                    onClick={handleLogout}
                  >
                    Log Out
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* FOOTER */}

          <footer className="ss-dashboard-footer">
            <span>
              &copy; {new Date().getFullYear()}{" "}
              SkillSync
            </span>

            <span>
              Build your skills. Find your
              opportunities.
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;