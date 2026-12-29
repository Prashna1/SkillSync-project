import { useEffect, useState } from "react";
import {
    NavLink,
    useLocation,
    useNavigate,
    useParams
} from "react-router-dom";

import {
    getQuizResult,
    getStudentProfile,
    getToken,
    clearToken
} from "../../services/api";

import "../ProfilePage.css";
import "./QuizResultPage.css";

const menuItems = [
    { label: "Dashboard", path: "/dashboard", icon: "dashboard" },
    { label: "Profile", path: "/profile", icon: "profile" },
    { label: "Assessments", path: "/skill-assessment", icon: "assessment" },
    { label: "Recommendations", path: "/internships", icon: "recommendation" },
    { label: "Saved Internships", path: "/my-saved-internships", icon: "saved" },
    { label: "Settings", path: "/profile", icon: "settings" }
];

const iconPaths = {
    dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    profile: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2",
    assessment: "M8 4H5v17h14V4h-3 M8 2h8v5H8z M8 12h8 M8 16h8",
    recommendation: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
    saved: "M6 3h12v18l-6-4-6 4z",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3",
    logout: "M10 3H4v18h6 M9 12h12 M17 8l4 4-4 4",
    search: "M15 10a5 5 0 1 1-10 0 5 5 0 0 1 10 0 M14 14l6 6",
    download: "M12 3v12 M7 10l5 5 5-5 M4 17v4h16v-4",
    retake: "M3 12a9 9 0 1 1 3 7 M3 4v8h8",
    check: "M5 12l4 4L19 6",
    clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M12 6v6l4 2",
    bulb: "M9 18h6 M10 22h4 M8 15a7 7 0 1 1 8 0l-1 3H9z"
};

function Icon({ name, size = 19 }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={iconPaths[name]} />
        </svg>
    );
}

const categoryColors = [
    "#10b981",
    "#2563eb",
    "#f59e0b",
    "#dc2626",
    "#7c3aed"
];

function normalizePercentage(value) {
    const number = Number(value);

    return Number.isFinite(number)
        ? Math.max(0, Math.min(100, number))
        : 0;
}

function parseCategories(value) {
    if (!value) return {};

    if (typeof value === "string") {
        try {
            return JSON.parse(value) || {};
        } catch {
            return {};
        }
    }

    return value;
}

function formatDuration(startedAt, submittedAt) {
    if (!startedAt || !submittedAt) {
        return "Unavailable";
    }

    const seconds = Math.floor(
        (new Date(submittedAt).getTime() -
            new Date(startedAt).getTime()) / 1000
    );

    if (!Number.isFinite(seconds) || seconds < 0) {
        return "Unavailable";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}m ${remainingSeconds}s`;
}

export default function QuizResultPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const { attemptId } = useParams();

    const [student, setStudent] = useState(null);
    const [result, setResult] = useState(null);
    const [review, setReview] = useState([]);
    const [status, setStatus] = useState("");
    const [attempt, setAttempt] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [showReview, setShowReview] = useState(false);
    const [imageError, setImageError] = useState(false);

    const currentAttemptId =
        attemptId ||
        location.state?.attemptId ||
        location.state?.attempt_id;

    useEffect(() => {
        if (!getToken()) {
            navigate("/login", { replace: true });
            return;
        }

        if (!currentAttemptId) {
            setError("Please select a submitted assessment.");
            setLoading(false);
            return;
        }

        if (!attemptId) {
            navigate(
                `/skill-assessment/result/${currentAttemptId}`,
                { replace: true }
            );
            return;
        }

        let active = true;

        async function loadResult() {
            try {
                setLoading(true);
                setError("");
                setResult(null);

                const response = await getQuizResult(
                    currentAttemptId
                );

                if (!active) return;

                setResult(response.result);
                setReview(
                    Array.isArray(response.review)
                        ? response.review
                        : []
                );

                setStatus(response.status);
                setAttempt(response.attempt || null);

            } catch (err) {
                if (active) {
                    setError(
                        err.message ||
                        "Unable to retrieve assessment results."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadResult();

        return () => {
            active = false;
        };

    }, [attemptId, currentAttemptId, navigate]);

    useEffect(() => {
        let active = true;

        async function loadStudent() {
            try {
                const response = await getStudentProfile();

                if (active) {
                    setStudent(response.student);
                }
            } catch {
                // Results can still be displayed if profile loading fails.
            }
        }

        if (getToken()) {
            loadStudent();
        }

        return () => {
            active = false;
        };
    }, []);

    const handleLogout = () => {
        clearToken();
        navigate("/login");
    };

    const handleSearch = (event) => {
        event.preventDefault();

        navigate(
            search.trim()
                ? `/internships?search=${encodeURIComponent(search.trim())}`
                : "/internships"
        );
    };

    const firstName =
        student?.name?.split(" ")[0] || "Student";

    const profilePicture = student?.profile_picture
        ? student.profile_picture.startsWith("http")
            ? student.profile_picture
            : `http://localhost:5000${student.profile_picture}`
        : "";

    const percentage = normalizePercentage(result?.percentage);

    const correctAnswers = Number(
        result?.correct_answers || 0
    );

    const incorrectAnswers = Number(
        result?.incorrect_answers || 0
    );

    const totalQuestions =
        correctAnswers + incorrectAnswers;

    const categoryScores = parseCategories(
        result?.category_scores
    );

    const categories = Object.entries(categoryScores).map(
        ([name, data]) => ({
            name,
            correct: Number(data.correct || 0),
            total: Number(data.total || 0),
            percentage: normalizePercentage(
                data.percentage ??
                (data.total > 0
                    ? (data.correct / data.total) * 100
                    : 0)
            )
        })
    );

    const weakCategories = categories
        .filter(category => category.percentage < 60)
        .sort((a, b) => a.percentage - b.percentage);

    let performance = "Needs Improvement";

    if (percentage >= 80) {
        performance = "Excellent";
    } else if (percentage >= 60) {
        performance = "Good";
    } else if (percentage >= 40) {
        performance = "Average";
    }

    const getAnswerLabel = (question, answer) => {
        if (!answer) return "Not answered";

        const index = ["A", "B", "C", "D"].indexOf(
            String(answer).toUpperCase()
        );

        const options = Array.isArray(question.options)
            ? question.options
            : [
                question.option_a,
                question.option_b,
                question.option_c,
                question.option_d
            ];

        return index >= 0
            ? options[index] || answer
            : answer;
    };

    return (
        <div className="sp-layout qr-layout">

            {/* SIDEBAR */}
            <aside className="sp-sidebar">

                <NavLink
                    to="/dashboard"
                    className="sp-brand"
                >
                    <img
                        src="/skillsync-logo.jpg"
                        alt="SkillSync"
                    />
                    <span>SkillSync</span>
                </NavLink>

                <nav className="sp-navigation">
                    {menuItems.map(item => (
                        <NavLink
                            key={item.label}
                            to={item.path}
                            className={({ isActive }) =>
                                `sp-nav-link ${
                                    isActive ||
                                    item.label === "Assessments"
                                        ? "active"
                                        : ""
                                }`
                            }
                        >
                            <Icon name={item.icon} />
                            <span>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="sp-sidebar-bottom">
                    <button
                        className="sp-nav-link sp-logout"
                        onClick={handleLogout}
                    >
                        <Icon name="logout" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <div className="sp-main">

                {/* TOP BAR */}
                <header className="sp-topbar">

                    <form
                        className="sp-search"
                        onSubmit={handleSearch}
                    >
                        <Icon name="search" />

                        <input
                            type="search"
                            placeholder="Search internships..."
                            aria-label="Search internships"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />
                    </form>

                    <button
                        className="sp-account-button"
                        onClick={() => navigate("/profile")}
                    >
                        <div className="sp-avatar sp-avatar-small">
                            {profilePicture && !imageError ? (
                                <img
                                    src={profilePicture}
                                    alt={firstName}
                                    onError={() =>
                                        setImageError(true)
                                    }
                                />
                            ) : (
                                firstName.charAt(0).toUpperCase()
                            )}
                        </div>

                        <span>{firstName}</span>
                    </button>
                </header>

                <div className="qr-content">

                    {loading ? (
                        <section className="qr-card qr-empty">
                            <h2>Loading assessment results...</h2>
                            <p>Please wait.</p>
                        </section>
                    ) : error || !result ? (
                        <section className="qr-card qr-empty">
                            <h2>Assessment Result Not Available</h2>

                            <p>
                                {error ||
                                    "No submitted result was found."}
                            </p>

                            <button
                                className="qr-primary"
                                onClick={() =>
                                    navigate("/skill-assessment")
                                }
                            >
                                Back to Assessments
                            </button>
                        </section>
                    ) : (
                        <>

                            {/* PAGE HEADER */}
                            <div className="qr-breadcrumb">
                                <button
                                    onClick={() =>
                                        navigate("/skill-assessment")
                                    }
                                >
                                    Assessments
                                </button>

                                <span>/</span>
                                <span>Assessment Results</span>
                            </div>

                            <div className="qr-heading">
                                <div>
                                    <h1>Your Assessment Results</h1>

                                    <p>
                                        Here's how you performed in
                                        the skill assessment.
                                    </p>
                                </div>

                                <div className="qr-heading-actions">
                                    <button
                                        className="qr-secondary"
                                        onClick={() => window.print()}
                                    >
                                        <Icon name="download" size={16} />
                                        Export Report
                                    </button>

                                    <button
                                        className="qr-primary"
                                        onClick={() =>
                                            navigate("/skill-assessment")
                                        }
                                    >
                                        <Icon name="retake" size={16} />
                                        Retake Quiz
                                    </button>
                                </div>
                            </div>

                            {/* SUMMARY CARDS */}
                            <section className="qr-stats">

                                <div className="qr-stat">
                                    <div className="qr-stat-icon">
                                        <Icon name="clock" />
                                    </div>

                                    <div>
                                        <span>Time Taken</span>

                                        <strong>
                                            {formatDuration(
                                                attempt?.started_at ||
                                                result.started_at,
                                                attempt?.submitted_at ||
                                                result.submitted_at
                                            )}
                                        </strong>
                                    </div>
                                </div>

                                <div className="qr-stat">
                                    <div className="qr-stat-icon">
                                        <Icon name="assessment" />
                                    </div>

                                    <div>
                                        <span>Total Questions</span>
                                        <strong>{totalQuestions}</strong>
                                    </div>
                                </div>

                                <div className="qr-stat">
                                    <div className="qr-stat-icon">
                                        <Icon name="check" />
                                    </div>

                                    <div>
                                        <span>Correct Answers</span>

                                        <strong>
                                            {correctAnswers} / {totalQuestions}
                                        </strong>
                                    </div>
                                </div>

                                <div className="qr-stat">
                                    <div className="qr-stat-icon">
                                        <Icon name="check" />
                                    </div>

                                    <div>
                                        <span>Status</span>
                                        <strong>{status}</strong>
                                    </div>
                                </div>

                            </section>

                            {status === "Timed Out" && (
                                <div className="qr-notice">
                                    Your assessment was submitted
                                    automatically when the timer expired.
                                </div>
                            )}

                            {/* SCORE AND SKILL BREAKDOWN */}
                            <section className="qr-card qr-score-layout">

                                <div className="qr-overall">

                                    <div
                                        className="qr-score-circle"
                                        style={{
                                            "--qr-score": `${percentage}%`
                                        }}
                                    >
                                        <div className="qr-score-inner">
                                            <strong>{percentage}%</strong>
                                            <span>Overall Score</span>
                                            <small>{performance}</small>
                                        </div>
                                    </div>

                                    <p>
                                        {correctAnswers} correct answers
                                        out of {totalQuestions} questions.
                                    </p>

                                    <span className="qr-attempt-id">
                                        Attempt #{currentAttemptId}
                                    </span>
                                </div>

                                <div className="qr-breakdown">
                                    <h2>Skill Breakdown</h2>

                                    <p>
                                        Your performance across the
                                        technical assessment categories.
                                    </p>

                                    {categories.length === 0 && (
                                        <p>No category scores available.</p>
                                    )}

                                    {categories.map((category, index) => (
                                        <div
                                            className="qr-category"
                                            key={category.name}
                                        >
                                            <div className="qr-category-heading">
                                                <span>
                                                    {category.name}
                                                </span>

                                                <strong>
                                                    {category.percentage.toFixed(0)}%
                                                </strong>
                                            </div>

                                            <div className="qr-progress-track">
                                                <div
                                                    className="qr-progress-fill"
                                                    style={{
                                                        width: `${category.percentage}%`,
                                                        background:
                                                            categoryColors[
                                                                index %
                                                                categoryColors.length
                                                            ]
                                                    }}
                                                />
                                            </div>

                                            <small>
                                                {category.correct} of{" "}
                                                {category.total} correct
                                            </small>
                                        </div>
                                    ))}
                                </div>

                            </section>

                            {/* SKILL GAPS */}
                            <section className="qr-card qr-suggestions">

                                <div className="qr-suggestion-icon">
                                    <Icon name="bulb" size={25} />
                                </div>

                                <div>
                                    <h2>Skill Gaps & Suggestions</h2>

                                    {weakCategories.length > 0 ? (
                                        <>
                                            <p>
                                                Focus on improving the
                                                following technical skills:
                                            </p>

                                            <div className="qr-skill-tags">
                                                {weakCategories.map(category => (
                                                    <span key={category.name}>
                                                        {category.name}
                                                    </span>
                                                ))}
                                            </div>

                                            <p>
                                                Review your incorrect answers
                                                and practise these topics
                                                before retaking the assessment.
                                            </p>
                                        </>
                                    ) : (
                                        <p>
                                            {categories.length > 0
                                                ? "All assessed categories scored at least 60%. Continue practising to strengthen your knowledge."
                                                : "Skill suggestions are unavailable for this result."}
                                        </p>
                                    )}
                                </div>

                            </section>

                            {/* ANSWER REVIEW */}
                            <section className="qr-card qr-review-section">

                                <div className="qr-review-header">
                                    <div>
                                        <h2>Answer Review</h2>

                                        <p>
                                            Review your answers and
                                            learn from your mistakes.
                                        </p>
                                    </div>

                                    <button
                                        className="qr-secondary"
                                        onClick={() =>
                                            setShowReview(!showReview)
                                        }
                                        aria-expanded={showReview}
                                    >
                                        {showReview
                                            ? "Hide Answers"
                                            : "View Answers"}
                                    </button>
                                </div>

                                {showReview && (
                                    <div className="qr-review-list">

                                        {review.length === 0 && (
                                            <p>
                                                No answer review available.
                                            </p>
                                        )}

                                        {review.map((question, index) => (
                                            <article
                                                className={`qr-review-card ${
                                                    question.is_correct
                                                        ? "qr-correct"
                                                        : "qr-incorrect"
                                                }`}
                                                key={question.question_id}
                                            >
                                                <div className="qr-question-header">
                                                    <span>
                                                        Question {index + 1}
                                                    </span>

                                                    <span
                                                        className={
                                                            question.is_correct
                                                                ? "qr-correct-label"
                                                                : "qr-incorrect-label"
                                                        }
                                                    >
                                                        {question.is_correct
                                                            ? "Correct"
                                                            : question.selected_answer
                                                                ? "Incorrect"
                                                                : "Not Answered"}
                                                    </span>
                                                </div>

                                                <h3>
                                                    {question.question ||
                                                        question.question_text}
                                                </h3>

                                                <div className="qr-answer">
                                                    <strong>Your Answer</strong>

                                                    <p>
                                                        {getAnswerLabel(
                                                            question,
                                                            question.selected_answer
                                                        )}
                                                    </p>
                                                </div>

                                                <div className="qr-answer qr-right-answer">
                                                    <strong>Correct Answer</strong>

                                                    <p>
                                                        {getAnswerLabel(
                                                            question,
                                                            question.correct_answer
                                                        )}
                                                    </p>
                                                </div>

                                                <div className="qr-answer qr-explanation">
                                                    <strong>Explanation</strong>

                                                    <p>
                                                        {question.explanation ||
                                                            "No explanation available."}
                                                    </p>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}

                            </section>

                            <div className="qr-bottom-actions">
                                <button
                                    className="qr-secondary"
                                    onClick={() =>
                                        navigate("/dashboard")
                                    }
                                >
                                    Back to Dashboard
                                </button>

                                <button
                                    className="qr-primary"
                                    onClick={() =>
                                        navigate("/skill-assessment")
                                    }
                                >
                                    Back to Assessments
                                </button>
                            </div>

                        </>
                    )}
                </div>
            </div>
        </div>
    );
}