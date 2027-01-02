import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import StudentSidebar from "../components/StudentSidebar";
import RecommendationActions from "../components/RecommendationActions";

import {
    getToken,
    getMySavedInternships,
    getMyApplications
} from "../services/api";

import "./RecommendationsPage.css";

const API_URL = "http://localhost:5000/api";

export default function RecommendationsPage() {
    const navigate = useNavigate();

    const [recommendations, setRecommendations] = useState([]);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [matchFilter, setMatchFilter] = useState("All");
    const [sortBy, setSortBy] = useState("highest");

    const [expandedId, setExpandedId] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [analysisLoading, setAnalysisLoading] = useState(false);
    const [analysisError, setAnalysisError] = useState("");

    const [savedIds, setSavedIds] = useState([]);
    const [appliedIds, setAppliedIds] = useState([]);
    const [statusReady, setStatusReady] = useState(false);
    const [statusError, setStatusError] = useState("");

    // LOAD SAVED AND APPLIED INTERNSHIP STATUS
    const fetchStudentStatus = useCallback(async (signal) => {
        try {
            setStatusReady(false);
            setStatusError("");

            const [savedResponse, applicationResponse] =
                await Promise.all([
                    getMySavedInternships(),
                    getMyApplications()
                ]);

            if (signal?.aborted) return;

            const savedList =
                savedResponse.savedInternships;

            const applicationList =
                applicationResponse.applications ||
                applicationResponse.myApplications;

            if (
                !Array.isArray(savedList) ||
                !Array.isArray(applicationList)
            ) {
                throw new Error(
                    "Unable to identify saved internships or applications."
                );
            }

            setSavedIds(
                savedList.map((item) =>
                    Number(item.internship_id)
                )
            );

            setAppliedIds(
                applicationList.map((item) =>
                    Number(item.internship_id)
                )
            );

            setStatusReady(true);

        } catch (err) {
            if (!signal?.aborted) {
                setStatusError(
                    err.message ||
                    "Unable to load internship status."
                );
            }
        }
    }, []);

    // LOAD PERSONALIZED RECOMMENDATIONS
    const fetchRecommendations = useCallback(async (signal) => {
        const token = getToken();

        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setExpandedId(null);
            setAnalysis(null);

            const response = await fetch(
                `${API_URL}/matching/recommendations`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    signal
                }
            );

            if (response.status === 401) {
                navigate("/login");
                return;
            }

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message ||
                    "Unable to load recommendations."
                );
            }

            if (signal?.aborted) return;

            setRecommendations(data.recommendations || []);
            setProfile(data);

            await fetchStudentStatus(signal);

        } catch (err) {
            if (err.name !== "AbortError") {
                setError(err.message);
            }
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, [navigate, fetchStudentStatus]);

    useEffect(() => {
        const controller = new AbortController();

        fetchRecommendations(controller.signal);

        return () => controller.abort();
    }, [fetchRecommendations]);

    // UPDATE SAVED INTERNSHIP STATUS
    const handleSavedChange = (internshipId, saved) => {
        const id = Number(internshipId);

        setSavedIds((previous) => {
            if (saved) {
                return [...new Set([...previous, id])];
            }

            return previous.filter((item) => item !== id);
        });
    };

    // UPDATE APPLICATION STATUS
    const handleApplied = (internshipId) => {
        const id = Number(internshipId);

        setAppliedIds((previous) => [
            ...new Set([...previous, id])
        ]);
    };

    // MATCH CLASSIFICATION
    const getMatchClass = (score) => {
        if (score == null) return "unavailable";
        if (score >= 80) return "strong";
        if (score >= 60) return "good";
        if (score >= 40) return "moderate";
        return "low";
    };

    const formatDeadline = (deadline) => {
        if (!deadline) return "No deadline specified";

        return new Date(deadline).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC"
        });
    };

    // LOAD SKILL GAP ANALYSIS
    useEffect(() => {
        if (expandedId === null) return;

        const controller = new AbortController();

        const loadAnalysis = async () => {
            try {
                setAnalysisLoading(true);
                setAnalysisError("");
                setAnalysis(null);

                const response = await fetch(
                    `${API_URL}/matching/${expandedId}/gaps`,
                    {
                        headers: {
                            Authorization: `Bearer ${getToken()}`
                        },
                        signal: controller.signal
                    }
                );

                if (response.status === 401) {
                    navigate("/login");
                    return;
                }

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message ||
                        "Unable to load skill analysis."
                    );
                }

                setAnalysis(data);

            } catch (err) {
                if (err.name !== "AbortError") {
                    setAnalysisError(err.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setAnalysisLoading(false);
                }
            }
        };

        loadAnalysis();

        return () => controller.abort();
    }, [expandedId, navigate]);

    const handleGapAnalysis = (id) => {
        setAnalysis(null);
        setAnalysisError("");

        setExpandedId((previous) =>
            previous === id ? null : id
        );
    };

    // SEARCH, FILTER AND SORT
    const filteredRecommendations = recommendations
        .filter((internship) => {
            const text = [
                internship.title,
                internship.company_name,
                internship.location,
                internship.internship_type
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return (
                text.includes(search.trim().toLowerCase()) &&
                (
                    matchFilter === "All" ||
                    internship.match_level === matchFilter
                )
            );
        })
        .sort((a, b) => {
            if (sortBy === "newest") {
                return new Date(b.created_at) -
                    new Date(a.created_at);
            }

            if (a.match_percentage == null) {
                return b.match_percentage == null ? 0 : 1;
            }

            if (b.match_percentage == null) return -1;

            return sortBy === "lowest"
                ? a.match_percentage - b.match_percentage
                : b.match_percentage - a.match_percentage;
        });

    const strongMatches = recommendations.filter(
        (item) =>
            item.match_percentage != null &&
            item.match_percentage >= 80
    ).length;

    const availableScores = recommendations
        .map((item) => item.match_percentage)
        .filter((score) => score != null);

    const bestMatch = availableScores.length
        ? Math.max(...availableScores)
        : null;

    const renderSkills = (skills, type, emptyMessage) => (
        <div className="recommendations-skill-tags">
            {skills?.length ? (
                skills.map((skill) => (
                    <span
                        key={skill.skill_id}
                        className={`recommendations-skill-tag ${type}`}
                    >
                        {skill.skill_name}
                    </span>
                ))
            ) : (
                <p>{emptyMessage}</p>
            )}
        </div>
    );

    return (
        <div className="recommendations-layout">

            <StudentSidebar />

            <main className="recommendations-main">

                <header className="recommendations-header">
                    <div>
                        <span className="recommendations-eyebrow">
                            CAREER OPPORTUNITIES
                        </span>

                        <h1>Internship Recommendations</h1>

                        <p>
                            Discover internships that align with
                            your skills and career development.
                        </p>
                    </div>

                    <Link
                        to="/skill-assessment"
                        className="recommendations-primary-btn"
                    >
                        Skill Assessment
                    </Link>
                </header>

                <section className="recommendations-hero">
                    <div>
                        <span className="recommendations-hero-tag">
                            PERSONALIZED FOR YOU
                        </span>

                        <h2>Your skills. Your opportunities.</h2>

                        <p>
                            Explore internships ranked according
                            to your assessed and self-reported
                            skills. Discover your strengths and
                            identify areas for improvement.
                        </p>

                        <button
                            className="recommendations-refresh-btn"
                            onClick={() => fetchRecommendations()}
                            disabled={loading}
                        >
                            {loading
                                ? "Refreshing..."
                                : "Refresh Recommendations"}
                        </button>
                    </div>
                </section>

                {!loading && !error && (
                    <section className="recommendations-stats">

                        <div className="recommendations-stat-card">
                            <span>Available Internships</span>
                            <strong>{recommendations.length}</strong>
                            <p>Current opportunities</p>
                        </div>

                        <div className="recommendations-stat-card">
                            <span>Strong Matches</span>
                            <strong>{strongMatches}</strong>
                            <p>80% compatibility or higher</p>
                        </div>

                        <div className="recommendations-stat-card">
                            <span>Highest Match</span>
                            <strong>
                                {bestMatch === null
                                    ? "N/A"
                                    : `${bestMatch}%`}
                            </strong>
                            <p>Based on your skill profile</p>
                        </div>

                        <div className="recommendations-stat-card">
                            <span>Assessed Skills</span>
                            <strong>
                                {profile?.total_assessed_skills || 0}
                            </strong>
                            <p>Latest completed assessment</p>
                        </div>

                    </section>
                )}

                {!loading &&
                    !error &&
                    profile &&
                    !profile.has_assessed_skills && (
                        <section className="recommendations-notice">
                            <div>
                                <h3>Complete your skill assessment</h3>
                                <p>
                                    Complete an assessment to improve
                                    your personalized recommendations.
                                </p>
                            </div>

                            <Link to="/skill-assessment">
                                Take Assessment
                            </Link>
                        </section>
                    )}

                {statusError && (
                    <section className="recommendations-notice">
                        <div>
                            <h3>Internship status unavailable</h3>
                            <p>{statusError}</p>
                        </div>

                        <button
                            className="recommendations-outline-btn"
                            onClick={() => fetchStudentStatus()}
                        >
                            Retry
                        </button>
                    </section>
                )}

                <section className="recommendations-results">

                    <div className="recommendations-section-heading">
                        <div>
                            <h2>Recommended Internships</h2>

                            <p>
                                {loading
                                    ? "Finding opportunities..."
                                    : `${filteredRecommendations.length} opportunities found`}
                            </p>
                        </div>
                    </div>

                    <div className="recommendations-filters">

                        <input
                            type="search"
                            placeholder="Search internships or companies"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <select
                            value={matchFilter}
                            aria-label="Filter by match level"
                            onChange={(e) =>
                                setMatchFilter(e.target.value)
                            }
                        >
                            <option value="All">
                                All Match Levels
                            </option>
                            <option value="Strong Match">
                                Strong Match
                            </option>
                            <option value="Good Match">
                                Good Match
                            </option>
                            <option value="Moderate Match">
                                Moderate Match
                            </option>
                            <option value="Low Match">
                                Low Match
                            </option>
                            <option value="Unavailable">
                                Unavailable
                            </option>
                        </select>

                        <select
                            value={sortBy}
                            aria-label="Sort internships"
                            onChange={(e) =>
                                setSortBy(e.target.value)
                            }
                        >
                            <option value="highest">
                                Highest Match
                            </option>
                            <option value="lowest">
                                Lowest Match
                            </option>
                            <option value="newest">
                                Newest First
                            </option>
                        </select>

                    </div>

                    {loading && (
                        <div className="recommendations-state">
                            <div className="recommendations-spinner" />
                            <h3>Finding your internship matches</h3>
                            <p>Analyzing your skill profile...</p>
                        </div>
                    )}

                    {!loading && error && (
                        <div className="recommendations-state">
                            <h3>Unable to load recommendations</h3>
                            <p>{error}</p>

                            <button
                                className="recommendations-primary-btn"
                                onClick={() => fetchRecommendations()}
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {!loading &&
                        !error &&
                        filteredRecommendations.length === 0 && (
                            <div className="recommendations-state">
                                <h3>No internships found</h3>

                                <p>
                                    Try changing your search
                                    or match filters.
                                </p>

                                <button
                                    className="recommendations-primary-btn"
                                    onClick={() => {
                                        setSearch("");
                                        setMatchFilter("All");
                                        setSortBy("highest");
                                    }}
                                >
                                    Reset Filters
                                </button>
                            </div>
                        )}

                    {!loading && !error && (
                        <div className="recommendations-list">

                            {filteredRecommendations.map((item) => {
                                const id = Number(item.internship_id);

                                const matchClass = getMatchClass(
                                    item.match_percentage
                                );

                                const score =
                                    item.match_percentage == null
                                        ? "N/A"
                                        : `${item.match_percentage}%`;

                                return (
                                    <article
                                        className="recommendations-card"
                                        key={id}
                                    >

                                        <div className="recommendations-card-top">

                                            <div className="recommendations-company-icon">
                                                {item.company_name
                                                    ?.charAt(0)
                                                    .toUpperCase() || "C"}
                                            </div>

                                            <div className="recommendations-job-info">
                                                <h3>{item.title}</h3>
                                                <p>{item.company_name}</p>

                                                <div className="recommendations-job-meta">
                                                    <span>
                                                        {item.location ||
                                                            "Not specified"}
                                                    </span>

                                                    <span>
                                                        {item.internship_type ||
                                                            "Internship"}
                                                    </span>

                                                    {item.rank != null && (
                                                        <span>
                                                            Rank #{item.rank}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div
                                                className={`recommendations-match-score ${matchClass}`}
                                            >
                                                <strong>{score}</strong>
                                                <span>{item.match_level}</span>
                                            </div>

                                        </div>

                                        <p className="recommendations-description">
                                            {item.description}
                                        </p>

                                        <div className="recommendations-progress-section">

                                            <div className="recommendations-progress-label">
                                                <span>Skill Compatibility</span>
                                                <strong>{score}</strong>
                                            </div>

                                            <div className="recommendations-progress-track">
                                                <div
                                                    className={`recommendations-progress-fill ${matchClass}`}
                                                    style={{
                                                        width: `${item.match_percentage ?? 0}%`
                                                    }}
                                                />
                                            </div>

                                            {item.reason && (
                                                <p>{item.reason}</p>
                                            )}

                                        </div>

                                        {item.total_required_skills > 0 && (
                                            <div className="recommendations-skills-grid">

                                                <div>
                                                    <h4>Matching Skills</h4>

                                                    {renderSkills(
                                                        item.matching_skills,
                                                        "matched",
                                                        "No fully matched skills"
                                                    )}
                                                </div>

                                                <div>
                                                    <h4>Skills to Improve</h4>

                                                    {renderSkills(
                                                        item.skill_gaps,
                                                        "improvement",
                                                        "No identified gaps"
                                                    )}
                                                </div>

                                                <div>
                                                    <h4>Missing Skill Evidence</h4>

                                                    {renderSkills(
                                                        item.missing_skills,
                                                        "missing",
                                                        "No missing skill evidence"
                                                    )}
                                                </div>

                                            </div>
                                        )}

                                        <div className="recommendations-card-footer">

                                            <span>
                                                Deadline:{" "}
                                                {formatDeadline(
                                                    item.application_deadline
                                                )}
                                            </span>

                                            <div className="recommendations-card-actions">

                                                <button
                                                    className="recommendations-outline-btn"
                                                    onClick={() =>
                                                        handleGapAnalysis(id)
                                                    }
                                                >
                                                    {expandedId === id
                                                        ? "Hide Skill Analysis"
                                                        : "Skill Gap Analysis"}
                                                </button>

                                                <Link
                                                    className="recommendations-primary-btn"
                                                    to={`/internships/${id}`}
                                                >
                                                    View Details
                                                </Link>

                                            </div>

                                        </div>

                                        <RecommendationActions
                                            internshipId={id}
                                            isSaved={savedIds.includes(id)}
                                            isApplied={appliedIds.includes(id)}
                                            statusReady={statusReady}
                                            onSavedChange={handleSavedChange}
                                            onApplied={handleApplied}
                                        />

                                        {expandedId === id && (
                                            <section className="recommendations-analysis">

                                                <h3>
                                                    Personalized Skill Analysis
                                                </h3>

                                                {analysisLoading && (
                                                    <p>
                                                        Loading skill analysis...
                                                    </p>
                                                )}

                                                {analysisError && (
                                                    <p className="recommendations-error">
                                                        {analysisError}
                                                    </p>
                                                )}

                                                {analysis && (
                                                    <>
                                                        <p>{analysis.message}</p>

                                                        <div className="recommendations-analysis-skills">

                                                            {analysis.skill_details?.map(
                                                                (skill) => (
                                                                    <div
                                                                        className="recommendations-analysis-skill"
                                                                        key={skill.skill_id}
                                                                    >

                                                                        <div className="recommendations-analysis-label">
                                                                            <strong>
                                                                                {skill.skill_name}
                                                                            </strong>

                                                                            <span>
                                                                                {skill.status}
                                                                            </span>
                                                                        </div>

                                                                        <p>
                                                                            Current:{" "}
                                                                            {skill.student_proficiency == null
                                                                                ? "Unknown"
                                                                                : `${skill.student_proficiency}%`}
                                                                            {" | "}
                                                                            Required:{" "}
                                                                            {skill.required_proficiency}%
                                                                        </p>

                                                                        <div className="recommendations-progress-track">
                                                                            <div
                                                                                className="recommendations-analysis-fill"
                                                                                style={{
                                                                                    width: `${skill.student_proficiency ?? 0}%`
                                                                                }}
                                                                            />
                                                                        </div>

                                                                        <small>
                                                                            Source: {skill.source}
                                                                        </small>

                                                                    </div>
                                                                )
                                                            )}

                                                        </div>

                                                        <h4>Learning Suggestions</h4>

                                                        {analysis.learning_suggestions?.length
                                                            ? analysis.learning_suggestions.map(
                                                                (suggestion) => (
                                                                    <div
                                                                        className="recommendations-learning-card"
                                                                        key={suggestion.skill_id}
                                                                    >

                                                                        <div>
                                                                            <strong>
                                                                                {suggestion.skill_name}
                                                                            </strong>

                                                                            <span>
                                                                                {suggestion.priority} Priority
                                                                            </span>
                                                                        </div>

                                                                        <p>
                                                                            {suggestion.suggestion}
                                                                        </p>

                                                                    </div>
                                                                )
                                                            )
                                                            : (
                                                                <p>
                                                                    No learning suggestions available.
                                                                </p>
                                                            )}

                                                    </>
                                                )}

                                            </section>
                                        )}

                                    </article>
                                );
                            })}

                        </div>
                    )}

                </section>

                <footer className="recommendations-disclaimer">
                    Match percentages represent skill compatibility,
                    not a guarantee of internship selection.
                    Self-reported skills are not independently verified.
                </footer>

            </main>

        </div>
    );
}