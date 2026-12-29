import StudentSidebar from "../../components/StudentSidebar";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getToken } from "../../services/api";
import "./SkillAssessmentPage.css";

export default function SkillAssessmentPage() {
    const navigate = useNavigate();

    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchParams] = useSearchParams();

    const showResults =
        searchParams.get("tab") === "results";

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const token = getToken();

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await fetch(
                    "http://localhost:5000/api/quiz/history",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message ||
                        "Unable to load assessment results."
                    );
                }

                setAttempts(data.attempts || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadHistory();
    }, [navigate]);

    const assessmentDetails = [
        {
            icon: "01",
            title: "Timed Assessment",
            description:
                "Complete the assessment within the time limit"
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
        "Complete the assessment before the timer expires.",
        "You can move freely between questions.",
        "You can change your answers before submitting.",
        "Your assessment will be submitted automatically when the time expires.",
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

                    {/* TAKE ASSESSMENT */}
                    {!showResults ? (
                        <>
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
                                                <h3>{detail.title}</h3>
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

                                                <span>{category}</span>
                                            </div>
                                        )
                                    )}
                                </div>
                            </section>

                            {/* INSTRUCTIONS */}
                            <section className="assessment-section instructions-section">
                                <h2>Assessment Instructions</h2>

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

                            {/* START ASSESSMENT */}
                            <div className="assessment-start">
                                <div>
                                    <h2>
                                        Ready to test your skills?
                                    </h2>

                                    <p>
                                        Take your time, stay focused,
                                        and do your best.
                                    </p>
                                </div>

                                <button
                                    className="start-assessment-btn"
                                    onClick={() =>
                                        navigate(
                                            "/skill-assessment/quiz"
                                        )
                                    }
                                >
                                    Start Assessment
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