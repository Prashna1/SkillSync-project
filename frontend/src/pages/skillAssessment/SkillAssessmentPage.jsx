import StudentSidebar from "../../components/StudentSidebar";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getToken } from "../../services/api";
import "./SkillAssessmentPage.css";

const QUIZ_API_URL = "http://localhost:5000/api/quiz";

export default function SkillAssessmentPage() {
    const navigate = useNavigate();

    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeAttempt, setActiveAttempt] = useState(null);
    const [statusLoading, setStatusLoading] = useState(true);
    const [statusError, setStatusError] = useState("");
    const [remainingTime, setRemainingTime] = useState(0);
    const [deadline, setDeadline] = useState(null);

    const [searchParams] = useSearchParams();

    const showResults =
        searchParams.get("tab") === "results";

    // Load completed assessment history.
    useEffect(() => {
        let active = true;

        const loadHistory = async () => {
            try {
                setLoading(true);
                setError("");

                const token = getToken();

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await fetch(
                    `${QUIZ_API_URL}/history`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message ||
                        "Unable to load assessment results."
                    );
                }

                if (active) {
                    setAttempts(data.attempts || []);
                }

            } catch (err) {
                if (active) {
                    setError(err.message);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadHistory();

        return () => {
            active = false;
        };
    }, [navigate, showResults]);


    // Check for unfinished assessments.
    useEffect(() => {
        let active = true;

        const loadAssessmentStatus = async () => {
            try {
                setStatusLoading(true);
                setStatusError("");

                const token = getToken();

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await fetch(
                    `${QUIZ_API_URL}/status`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message ||
                        "Unable to check assessment status."
                    );
                }

                if (!active) return;

                if (
                    data.has_active_attempt &&
                    data.attempt
                ) {
                    const seconds = Number(
                        data.attempt.remaining_seconds
                    );

                    if (
                        !Number.isFinite(seconds) ||
                        seconds < 0
                    ) {
                        throw new Error(
                            "Invalid assessment timer."
                        );
                    }

                    setActiveAttempt(data.attempt);

                    setRemainingTime(seconds);

                    setDeadline(
                        Date.now() + seconds * 1000
                    );

                } else {
                    setActiveAttempt(null);
                    setRemainingTime(0);
                    setDeadline(null);
                }

            } catch (err) {
                if (active) {
                    setStatusError(err.message);
                }
            } finally {
                if (active) {
                    setStatusLoading(false);
                }
            }
        };

        loadAssessmentStatus();

        window.addEventListener(
            "focus",
            loadAssessmentStatus
        );

        return () => {
            active = false;

            window.removeEventListener(
                "focus",
                loadAssessmentStatus
            );
        };
    }, [navigate, showResults]);


    // Display remaining time for an unfinished assessment.
    useEffect(() => {
        if (deadline === null) return;

        const updateTime = () => {
            setRemainingTime(
                Math.max(
                    0,
                    Math.ceil(
                        (deadline - Date.now()) / 1000
                    )
                )
            );
        };

        updateTime();

        const timer = setInterval(updateTime, 1000);

        return () => clearInterval(timer);

    }, [deadline]);


    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);

        const remainingSeconds = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            remainingSeconds
        ).padStart(2, "0")}`;
    };


    const isExpired =
        activeAttempt !== null &&
        remainingTime <= 0;


    const getButtonText = () => {
        if (statusLoading) {
            return "Checking Assessment...";
        }

        if (statusError) {
            return "Open Assessment";
        }

        if (isExpired) {
            return "Finalize Assessment";
        }

        if (activeAttempt) {
            return "Resume Assessment";
        }

        return "Start Assessment";
    };


    const assessmentDetails = [
        {
            icon: "01",
            title: "Timed Assessment",
            description:
                "Complete 20 questions within 25 minutes"
        },
        {
            icon: "02",
            title: "Retakes Allowed",
            description:
                "You can attempt the assessment again"
        }
    ];


    const categories = [
        "HTML & CSS",
        "JavaScript",
        "React",
        "Node.js & Express",
        "MySQL & Problem Solving"
    ];


    const instructions = [
        "The assessment contains 20 multiple-choice questions.",
        "You have 25 minutes to complete the assessment.",
        "You can move freely between questions.",
        "You can change your answers before submitting.",
        "Your progress is saved in this browser.",
        "The timer continues even if you leave the assessment page.",
        "Unfinished assessments can be resumed before the time expires.",
        "Expired assessments are submitted automatically when the assessment is open or reopened.",
        "You can view your results and answer feedback after submission."
    ];


    return (
        <div
            style={{
                display: "flex",
                minHeight: "100vh"
            }}
        >
            <StudentSidebar />

            <div
                className="assessment-page"
                style={{
                    flex: 1,
                    minWidth: 0
                }}
            >
                <div className="assessment-container">

                    {/* PAGE HEADER */}
                    <div
                        className="assessment-header"
                        style={{ marginBottom: "32px" }}
                    >
                        <span className="assessment-label">
                            SKILLSYNC | SKILL DEVELOPMENT
                        </span>

                        <h1>
                            {showResults
                                ? "Assessment Results"
                                : "Skill Assessment"}
                        </h1>

                        <p>
                            {showResults
                                ? "Track your performance, review your previous assessments, and monitor your skill development."
                                : "Discover your technical strengths, evaluate your knowledge, and identify areas where you can improve."}
                        </p>
                    </div>


                    {!showResults ? (
                        <>

                            {/* UNFINISHED ASSESSMENT */}
                            {!statusLoading && activeAttempt && (
                                <section
                                    className="assessment-section"
                                    style={{
                                        marginBottom: "24px",
                                        border: isExpired
                                            ? "1px solid #fed7aa"
                                            : "1px solid #bfdbfe",
                                        background: isExpired
                                            ? "#fff7ed"
                                            : "#eff6ff",
                                        borderRadius: "14px",
                                        padding: "24px"
                                    }}
                                >
                                    <span
                                        style={{
                                            display: "inline-block",
                                            fontSize: "12px",
                                            fontWeight: "700",
                                            letterSpacing: "1px",
                                            color: isExpired
                                                ? "#c2410c"
                                                : "#2563eb",
                                            marginBottom: "10px"
                                        }}
                                    >
                                        {isExpired
                                            ? "ASSESSMENT EXPIRED"
                                            : "ASSESSMENT IN PROGRESS"}
                                    </span>

                                    <h2>
                                        {isExpired
                                            ? "Your assessment time has expired"
                                            : "Continue your unfinished assessment"}
                                    </h2>

                                    <p
                                        style={{
                                            color: "#64748b",
                                            lineHeight: "1.7",
                                            marginTop: "8px"
                                        }}
                                    >
                                        {isExpired
                                            ? "Finalize your previous assessment to view your results before starting a new one."
                                            : "Return to your assessment and continue from where you left off."}
                                    </p>

                                    {!isExpired && (
                                        <div
                                            style={{
                                                marginTop: "18px",
                                                marginBottom: "18px"
                                            }}
                                        >
                                            <p
                                                style={{
                                                    color: "#64748b",
                                                    fontSize: "13px"
                                                }}
                                            >
                                                Time Remaining
                                            </p>

                                            <strong
                                                style={{
                                                    fontSize: "30px",
                                                    color: "#2563eb",
                                                    fontVariantNumeric:
                                                        "tabular-nums"
                                                }}
                                            >
                                                {formatTime(
                                                    remainingTime
                                                )}
                                            </strong>
                                        </div>
                                    )}

                                    <button
                                        className="start-assessment-btn"
                                        style={{
                                            marginTop: "12px"
                                        }}
                                        onClick={() =>
                                            navigate(
                                                "/skill-assessment/quiz"
                                            )
                                        }
                                    >
                                        {getButtonText()}
                                    </button>
                                </section>
                            )}


                            {/* STATUS ERROR */}
                            {statusError && (
                                <div
                                    className="history-error"
                                    role="alert"
                                    style={{
                                        marginBottom: "20px"
                                    }}
                                >
                                    {statusError}
                                </div>
                            )}


                            {/* ASSESSMENT DETAILS */}
                            <div className="assessment-details">
                                {assessmentDetails.map(
                                    (detail, index) => (
                                        <div
                                            className="assessment-detail-card"
                                            key={index}
                                        >
                                            <span className="detail-icon">
                                                {detail.icon}
                                            </span>

                                            <div>
                                                <h3>
                                                    {detail.title}
                                                </h3>

                                                <p>
                                                    {detail.description}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>


                            {/* ASSESSMENT CATEGORIES */}
                            <section className="assessment-section">
                                <h2>
                                    What will you be tested on?
                                </h2>

                                <p className="section-description">
                                    The assessment covers five important
                                    areas of web development.
                                </p>

                                <div className="assessment-categories">
                                    {categories.map(
                                        (category, index) => (
                                            <div
                                                className="category-item"
                                                key={index}
                                            >
                                                <span className="category-number">
                                                    {String(
                                                        index + 1
                                                    ).padStart(2, "0")}
                                                </span>

                                                <span>
                                                    {category}
                                                </span>
                                            </div>
                                        )
                                    )}
                                </div>
                            </section>


                            {/* ASSESSMENT INSTRUCTIONS */}
                            <section className="assessment-section instructions-section">

                                <h2>
                                    Assessment Instructions
                                </h2>

                                <ul>
                                    {instructions.map(
                                        (instruction, index) => (
                                            <li key={index}>
                                                <span className="instruction-check">
                                                    {"\u2713"}
                                                </span>

                                                {instruction}
                                            </li>
                                        )
                                    )}
                                </ul>
                            </section>


                            {/* START OR RESUME ASSESSMENT */}
                            <div className="assessment-start">
                                <div>
                                    <h2>
                                        {isExpired
                                            ? "Finalize your previous assessment"
                                            : activeAttempt
                                            ? "Ready to continue?"
                                            : "Ready to test your skills?"}
                                    </h2>

                                    <p>
                                        {isExpired
                                            ? "View your previous result before starting another assessment."
                                            : activeAttempt
                                            ? "Your unfinished assessment is waiting for you."
                                            : "Take your time, stay focused, and do your best."}
                                    </p>
                                </div>

                                <button
                                    className="start-assessment-btn"
                                    disabled={statusLoading}
                                    onClick={() =>
                                        navigate(
                                            "/skill-assessment/quiz"
                                        )
                                    }
                                >
                                    {getButtonText()}
                                </button>
                            </div>

                        </>
                    ) : (

                        /* ASSESSMENT RESULTS */
                        <section className="assessment-history">

                            {loading ? (
                                <p>
                                    Loading assessment results...
                                </p>

                            ) : error ? (
                                <div className="history-error">
                                    {error}
                                </div>

                            ) : attempts.length === 0 ? (
                                <div className="history-empty">

                                    <h3>
                                        No assessment results yet
                                    </h3>

                                    <p>
                                        Complete your first assessment
                                        to see your results here.
                                    </p>

                                    <button
                                        className="start-assessment-btn"
                                        onClick={() =>
                                            navigate("/skill-assessment")
                                        }
                                    >
                                        Take Assessment
                                    </button>
                                </div>

                            ) : (
                                <>

                                    {/* SUMMARY CARDS */}
                                    <div className="history-summary">

                                        <div className="history-summary-card">
                                            <p>Total Attempts</p>

                                            <h2>
                                                {attempts.length}
                                            </h2>
                                        </div>

                                        <div className="history-summary-card">
                                            <p>Best Score</p>

                                            <h2>
                                                {Math.max(
                                                    ...attempts.map(
                                                        attempt =>
                                                            Number(
                                                                attempt.percentage
                                                            )
                                                    )
                                                )}%
                                            </h2>
                                        </div>

                                        <div className="history-summary-card">
                                            <p>Latest Score</p>

                                            <h2>
                                                {Number(
                                                    attempts[0].percentage
                                                )}%
                                            </h2>
                                        </div>

                                    </div>


                                    {/* RESULTS TABLE */}
                                    <div className="history-table-wrapper">
                                        <table className="history-table">

                                            <thead>
                                                <tr>
                                                    <th>Attempt</th>
                                                    <th>Date</th>
                                                    <th>Score</th>
                                                    <th>Status</th>
                                                    <th>Action</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {attempts.map(
                                                    attempt => (
                                                        <tr
                                                            key={
                                                                attempt.attempt_id
                                                            }
                                                        >
                                                            <td>
                                                                #{attempt.attempt_id}
                                                            </td>

                                                            <td>
                                                                {new Date(
                                                                    attempt.submitted_at
                                                                ).toLocaleDateString()}
                                                            </td>

                                                            <td className="history-score">
                                                                {Number(
                                                                    attempt.percentage
                                                                )}%
                                                            </td>

                                                            <td>
                                                                <span
                                                                    className={`history-status ${
                                                                        attempt.status ===
                                                                        "Completed"
                                                                            ? "completed"
                                                                            : "timed-out"
                                                                    }`}
                                                                >
                                                                    {attempt.status}
                                                                </span>
                                                            </td>

                                                            <td>
                                                                <button
                                                                    className="view-result-btn"
                                                                    onClick={() =>
                                                                        navigate(
                                                                            `/skill-assessment/result/${attempt.attempt_id}`
                                                                        )
                                                                    }
                                                                >
                                                                    View Result
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    )
                                                )}
                                            </tbody>

                                        </table>
                                    </div>

                                </>
                            )}
                        </section>
                    )}

                </div>
            </div>
        </div>
    );
}