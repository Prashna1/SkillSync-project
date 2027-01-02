import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAllApplications,
  updateApplicationStatus,
  getStudentProfile,
  getToken,
} from "../services/api";

import "./AdminApplications.css";
import "./AdminApplicantMatching.css";

const API_URL = "http://localhost:5000/api";

const statuses = [
  "Pending",
  "Reviewed",
  "Accepted",
  "Rejected",
];

const matchLevels = [
  "Strong Match",
  "Good Match",
  "Moderate Match",
  "Low Match",
  "Unavailable",
];

const getScore = (application) => {
  if (
    !application.match_available ||
    application.match_percentage == null
  ) {
    return null;
  }

  const score = Number(application.match_percentage);

  return Number.isFinite(score)
    ? Math.min(100, Math.max(0, score))
    : null;
};

const getMatchClass = (score) => {
  if (score === null) return "unavailable";
  if (score >= 80) return "strong";
  if (score >= 60) return "good";
  if (score >= 40) return "moderate";
  return "low";
};

function ApplicantSkillMatch({ application }) {
  const score = getScore(application);
  const matchClass = getMatchClass(score);

  const skillDetails = application.skill_details || [];

  return (
    <div className={`aam-match-card aam-${matchClass}`}>
      <div className="aam-match-header">
        <div>
          <span className="aam-label">
            SKILL COMPATIBILITY
          </span>

          <h4>
            {score === null
              ? "Match Unavailable"
              : application.match_level}
          </h4>
        </div>

        <strong className="aam-score">
          {score === null ? "N/A" : `${score}%`}
        </strong>
      </div>

      {score !== null && (
        <>
          <div
            className="aam-progress"
            role="progressbar"
            aria-label="Skill compatibility"
            aria-valuenow={score}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="aam-progress-fill"
              style={{ width: `${score}%` }}
            />
          </div>

          <div className="aam-summary">
            <div>
              <strong>
                {application.total_matching_skills ?? 0}
              </strong>
              <span>Matched</span>
            </div>

            <div>
              <strong>
                {application.total_missing_skills ?? 0}
              </strong>
              <span>Missing</span>
            </div>

            <div>
              <strong>
                {application.total_skill_gaps ?? 0}
              </strong>
              <span>Skill Gaps</span>
            </div>
          </div>
        </>
      )}

      {score === null && (
        <p className="aam-message">
          {application.match_reason ||
            "Skill compatibility information is unavailable."}
        </p>
      )}

      {skillDetails.length > 0 && (
        <details className="aam-details">
          <summary>View Skill Analysis</summary>

          <div className="aam-skill-list">
            {skillDetails.map((skill) => (
              <div
                className="aam-skill"
                key={skill.skill_id}
              >
                <div className="aam-skill-header">
                  <div>
                    <h5>{skill.skill_name}</h5>
                    <span>{skill.category}</span>
                  </div>

                  <span
                    className={`aam-skill-status ${
                      skill.status === "Matched"
                        ? "matched"
                        : skill.status === "Missing"
                        ? "missing"
                        : "improvement"
                    }`}
                  >
                    {skill.status}
                  </span>
                </div>

                <div className="aam-skill-values">
                  <div>
                    <span>Required Proficiency</span>
                    <strong>
                      {skill.required_proficiency}%
                    </strong>
                  </div>

                  <div>
                    <span>Student Proficiency</span>
                    <strong>
                      {skill.student_proficiency == null
                        ? "Unavailable"
                        : `${skill.student_proficiency}%`}
                    </strong>
                  </div>

                  <div>
                    <span>Importance</span>
                    <strong>
                      {skill.importance_weight}/5
                    </strong>
                  </div>

                  <div>
                    <span>Proficiency Gap</span>
                    <strong>
                      {skill.proficiency_gap == null
                        ? "Unavailable"
                        : `${skill.proficiency_gap} pts`}
                    </strong>
                  </div>
                </div>

                <p className="aam-source">
                  Source: {skill.source || "Unavailable"}
                </p>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function AdminApplications() {
  const navigate = useNavigate();
  const updateLock = useRef(false);

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedMatch, setSelectedMatch] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  const [error, setError] = useState("");
  const [matchError, setMatchError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchApplications = async () => {
    setMatchError("");

    try {
      const token = getToken();

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const response = await fetch(
        `${API_URL}/applications/matches`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        navigate("/login", { replace: true });
        return;
      }

      if (response.status === 403) {
        navigate("/dashboard", { replace: true });
        return;
      }

      const data = await response.json();

      if (
        !response.ok ||
        !data.success ||
        !Array.isArray(data.applications)
      ) {
        throw new Error(
          data.message || "Unable to load applicant matches."
        );
      }

      setApplications(data.applications);

    } catch {
      // Preserve ordinary application management
      // if the matching API is temporarily unavailable.

      try {
        const response = await getAllApplications();

        if (!Array.isArray(response.applications)) {
          throw new Error("Invalid applications response.");
        }

        setApplications(response.applications);

        setMatchError(
          "Skill matching is temporarily unavailable. " +
          "You can still review and update applications."
        );

      } catch (fallbackError) {
        setApplications([]);

        setError(
          fallbackError.message ||
          "Unable to load applications."
        );
      }
    }
  };

  useEffect(() => {
    let active = true;

    const checkAdminAccess = async () => {
      try {
        const response = await getStudentProfile();

        if (!active) return;

        if (response.student?.role !== "Admin") {
          navigate("/dashboard", { replace: true });
          return;
        }

        setAuthorized(true);
        await fetchApplications();

      } catch {
        if (active) {
          navigate("/login", { replace: true });
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    checkAdminAccess();

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleRefresh = async () => {
    if (refreshing || updateLock.current) return;

    setRefreshing(true);
    setError("");
    setSuccess("");

    try {
      await fetchApplications();
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (
    applicationId,
    newStatus
  ) => {
    if (
      updateLock.current ||
      refreshing ||
      !statuses.includes(newStatus)
    ) {
      return;
    }

    updateLock.current = true;

    try {
      setUpdatingId(applicationId);
      setError("");
      setSuccess("");

      const response = await updateApplicationStatus(
        applicationId,
        newStatus
      );

      setApplications((previous) =>
        previous.map((application) =>
          application.application_id === applicationId
            ? { ...application, status: newStatus }
            : application
        )
      );

      setSuccess(
        response.message ||
        "Application status updated successfully!"
      );

      await fetchApplications();

    } catch (err) {
      setError(
        err.message ||
        "Unable to update application status."
      );
    } finally {
      setUpdatingId(null);
      updateLock.current = false;
    }
  };

  const totalApplications = applications.length;

  const pendingCount = applications.filter(
    (application) => application.status === "Pending"
  ).length;

  const reviewedCount = applications.filter(
    (application) => application.status === "Reviewed"
  ).length;

  const acceptedCount = applications.filter(
    (application) => application.status === "Accepted"
  ).length;

  const rejectedCount = applications.filter(
    (application) => application.status === "Rejected"
  ).length;

  const availableMatches = applications.filter(
    (application) => getScore(application) !== null
  ).length;

  const strongMatches = applications.filter(
    (application) => {
      const score = getScore(application);
      return score !== null && score >= 80;
    }
  ).length;

  const statistics = [
    {
      label: "Total Applications",
      count: totalApplications,
      icon: "ALL",
    },
    {
      label: "Pending",
      count: pendingCount,
      icon: "P",
    },
    {
      label: "Reviewed",
      count: reviewedCount,
      icon: "R",
    },
    {
      label: "Accepted",
      count: acceptedCount,
      icon: "A",
    },
    {
      label: "Rejected",
      count: rejectedCount,
      icon: "X",
    },
  ];

  const filteredApplications = applications
    .filter((application) => {
      const search = searchTerm.toLowerCase().trim();

      const matchesSearch = [
        application.student_name,
        application.student_email,
        application.title,
        application.company,
      ].some((value) =>
        String(value || "").toLowerCase().includes(search)
      );

      const matchesStatus =
        selectedStatus === "All" ||
        application.status === selectedStatus;

      const level =
        getScore(application) === null
          ? "Unavailable"
          : application.match_level;

      const matchesLevel =
        selectedMatch === "All" ||
        level === selectedMatch;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesLevel
      );
    })
    .sort((a, b) => {
      const scoreA = getScore(a);
      const scoreB = getScore(b);

      if (
        sortBy === "highest" ||
        sortBy === "lowest"
      ) {
        // Unavailable scores always appear last.

        if (scoreA === null && scoreB !== null) return 1;
        if (scoreB === null && scoreA !== null) return -1;

        if (scoreA !== null && scoreB !== null) {
          const difference =
            sortBy === "highest"
              ? scoreB - scoreA
              : scoreA - scoreB;

          if (difference !== 0) return difference;
        }
      }

      const dateA =
        new Date(a.applied_at).getTime() || 0;

      const dateB =
        new Date(b.applied_at).getTime() || 0;

      return (
        dateB - dateA ||
        Number(b.application_id) -
        Number(a.application_id)
      );
    });

  if (loading) {
    return (
      <div className="admin-applications-loading">
        <div className="admin-applications-spinner" />
        <p>Loading student applications...</p>
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="admin-applications-page">

      {/* HERO SECTION */}

      <section className="admin-applications-hero">
        <div className="admin-applications-hero-content">
          <span className="admin-applications-label">
            ADMINISTRATION PANEL
          </span>

          <h1>Application Management</h1>

          <p>
            Review student applications, explore skill
            compatibility and make informed decisions.
          </p>

          <div className="admin-applications-hero-stats">
            <div>
              <strong>{totalApplications}</strong>
              <span>Total Applications</span>
            </div>

            <div>
              <strong>{pendingCount}</strong>
              <span>Awaiting Review</span>
            </div>
          </div>
        </div>

        <div className="admin-applications-hero-image">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900&auto=format&fit=crop"
            alt="Team reviewing applications"
          />
        </div>
      </section>

      <div className="admin-applications-content">

        <div className="aam-toolbar">
          <button
            type="button"
            className="admin-applications-back"
            onClick={() => navigate("/admin")}
          >
            Back to Admin Dashboard
          </button>

          <button
            type="button"
            className="aam-refresh-button"
            disabled={refreshing || updatingId !== null}
            onClick={handleRefresh}
          >
            {refreshing
              ? "Refreshing..."
              : "Refresh Applications"}
          </button>
        </div>

        {error && (
          <div
            className="admin-applications-alert error"
            role="alert"
          >
            {error}
          </div>
        )}

        {matchError && (
          <div className="aam-warning" role="alert">
            {matchError}
          </div>
        )}

        {success && (
          <div
            className="admin-applications-alert success"
            role="status"
          >
            {success}
          </div>
        )}

        {/* APPLICATION OVERVIEW */}

        <section className="admin-application-overview">
          <div className="admin-application-heading">
            <span>APPLICATION ANALYTICS</span>

            <h2>Application Overview</h2>

            <p>
              Track the current status of student
              applications.
            </p>
          </div>

          <div className="admin-application-stats-grid">
            {statistics.map((item) => (
              <article
                className="admin-application-stat-card"
                key={item.label}
              >
                <div className="admin-application-stat-icon">
                  {item.icon}
                </div>

                <div>
                  <strong>{item.count}</strong>
                  <p>{item.label}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="aam-overview-grid">
            <div className="aam-overview-card">
              <span>Available Match Scores</span>
              <strong>
                {matchError ? "N/A" : availableMatches}
              </strong>
            </div>

            <div className="aam-overview-card">
              <span>Strong Matches</span>
              <strong>
                {matchError ? "N/A" : strongMatches}
              </strong>
            </div>

            <div className="aam-overview-card">
              <span>Unavailable Matches</span>
              <strong>
                {matchError
                  ? "N/A"
                  : totalApplications - availableMatches}
              </strong>
            </div>
          </div>
        </section>

        {/* SEARCH, FILTER AND SORT */}

        <section className="admin-application-search-section">
          <div className="admin-application-heading">
            <span>APPLICATION DIRECTORY</span>

            <h2>Find Applications</h2>

            <p>
              Search applicants and filter by application
              status or skill compatibility.
            </p>
          </div>

          <div className="admin-application-filters aam-filters">

            <div className="admin-application-search">
              <label htmlFor="application-search">
                Search Applications
              </label>

              <input
                id="application-search"
                type="text"
                placeholder="Student, email, internship..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
              />
            </div>

            <div className="admin-application-status-filter">
              <label htmlFor="application-filter">
                Application Status
              </label>

              <select
                id="application-filter"
                value={selectedStatus}
                onChange={(event) =>
                  setSelectedStatus(event.target.value)
                }
              >
                <option value="All">All Statuses</option>

                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-application-status-filter">
              <label htmlFor="match-filter">
                Match Level
              </label>

              <select
                id="match-filter"
                value={selectedMatch}
                onChange={(event) =>
                  setSelectedMatch(event.target.value)
                }
              >
                <option value="All">All Matches</option>

                {matchLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <div className="admin-application-status-filter">
              <label htmlFor="application-sort">
                Sort By
              </label>

              <select
                id="application-sort"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value)
                }
              >
                <option value="newest">
                  Newest Applications
                </option>

                <option value="highest">
                  Highest Match
                </option>

                <option value="lowest">
                  Lowest Match
                </option>
              </select>
            </div>

          </div>

          <button
            type="button"
            className="aam-reset-button"
            onClick={() => {
              setSearchTerm("");
              setSelectedStatus("All");
              setSelectedMatch("All");
              setSortBy("newest");
            }}
          >
            Reset Filters
          </button>
        </section>

        {/* APPLICATION RESULTS */}

        <section className="admin-application-results">
          <div className="admin-application-results-heading">
            <div>
              <span>REVIEW AND MANAGE</span>
              <h2>Student Applications</h2>
            </div>

            <span className="admin-application-results-count">
              {filteredApplications.length} Applications
            </span>
          </div>

          <div className="aam-disclaimer">
            Match scores represent current skill compatibility,
            not hiring probability. Self-reported skills are
            not independently verified. Review each application
            before making a decision.
          </div>

          {filteredApplications.length === 0 ? (
            <div className="admin-application-empty">
              <h3>No matching applications</h3>

              <p>
                {error
                  ? "Try refreshing the applications."
                  : "Try changing your search or filters."}
              </p>
            </div>
          ) : (
            <div className="admin-application-list">
              {filteredApplications.map((application) => (
                <article
                  className="admin-application-card"
                  key={application.application_id}
                >

                  <div className="admin-application-card-header">
                    <div>
                      <span className="admin-application-id">
                        APPLICATION #{application.application_id}
                      </span>

                      <h3>{application.title}</h3>

                      <p className="admin-application-company">
                        {application.company}
                      </p>
                    </div>

                    <span
                      className={`admin-application-status status-${(
                        application.status || "Pending"
                      ).toLowerCase()}`}
                    >
                      {application.status}
                    </span>
                  </div>

                  <div className="admin-application-student">
                    <div className="admin-application-avatar">
                      {(application.student_name || "S")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <span>APPLICANT</span>
                      <h4>{application.student_name}</h4>
                      <p>{application.student_email}</p>
                    </div>
                  </div>

                  <div className="admin-application-date">
                    <strong>Applied On:</strong>{" "}

                    {application.applied_at
                      ? new Date(
                          application.applied_at
                        ).toLocaleDateString()
                      : "Not available"}
                  </div>

                  {/* APPLICANT SKILL MATCHING */}

                  <ApplicantSkillMatch
                    application={application}
                  />

                  {/* COVER LETTER */}

                  <div className="admin-application-cover">
                    <h4>Cover Letter</h4>

                    <p>
                      {application.cover_letter ||
                        "No cover letter provided."}
                    </p>
                  </div>

                  {/* UPDATE STATUS */}

                  <div className="admin-application-update">
                    <label
                      htmlFor={`status-${application.application_id}`}
                    >
                      Update Application Status
                    </label>

                    <select
                      id={`status-${application.application_id}`}
                      value={application.status}
                      disabled={
                        updatingId !== null || refreshing
                      }
                      onChange={(event) =>
                        handleStatusChange(
                          application.application_id,
                          event.target.value
                        )
                      }
                    >
                      {statuses.map((status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status}
                        </option>
                      ))}
                    </select>

                    {updatingId ===
                      application.application_id && (
                      <span className="admin-application-updating">
                        Updating status...
                      </span>
                    )}
                  </div>

                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminApplications;