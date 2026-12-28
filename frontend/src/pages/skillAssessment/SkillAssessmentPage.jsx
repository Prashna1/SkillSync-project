
import { useNavigate } from "react-router-dom";
import "./SkillAssessmentPage.css";

export default function SkillAssessmentPage() {
    const navigate = useNavigate();

    const assessmentDetails = [
        {
            icon: "📝",
            title: "20 Questions",
            description: "Test your technical knowledge"
        },
        {
            icon: "⏱️",
            title: "25 Minutes",
            description: "Complete the assessment on time"
        },
        {
            icon: "🔄",
            title: "Retakes Allowed",
            description: "You can attempt the assessment again"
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
        "You can move freely between questions using the question navigator.",
        "You can change your answers before submitting.",
        "Your assessment will be submitted automatically when the time expires.",
        "You can view your results and answer feedback after submission."
    ];

    return (
        <div className="assessment-page">
            <div className="assessment-container">

                <div className="assessment-header">
                    <span className="assessment-label">
                        SKILLSYNC • SKILL DEVELOPMENT
                    </span>

                    <h1>Skill Assessment</h1>

                    <p>
                        Discover your technical strengths, evaluate your
                        knowledge, and identify areas where you can improve.
                    </p>
                </div>

                <div className="assessment-details">
                    {assessmentDetails.map((detail, index) => (
                        <div className="assessment-detail-card" key={index}>
                            <span className="detail-icon">
                                {detail.icon}
                            </span>

                            <div>
                                <h3>{detail.title}</h3>
                                <p>{detail.description}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <section className="assessment-section">
                    <h2>What will you be tested on?</h2>

                    <p className="section-description">
                        The assessment covers five important areas of
                        web development.
                    </p>

                    <div className="assessment-categories">
                        {categories.map((category, index) => (
                            <div className="category-item" key={index}>
                                <span className="category-number">
                                    {String(index + 1).padStart(2, "0")}
                                </span>

                                <span>{category}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="assessment-section instructions-section">
                    <h2>Assessment Instructions</h2>

                    <ul>
                        {instructions.map((instruction, index) => (
                            <li key={index}>
                                <span className="instruction-check">✓</span>
                                {instruction}
                            </li>
                        ))}
                    </ul>
                </section>

                <div className="assessment-start">
                    <div>
                        <h2>Ready to test your skills?</h2>
                        <p>
                            Take your time, stay focused, and do your best.
                        </p>
                    </div>

                    <button
                        className="start-assessment-btn"
                        onClick={() => navigate("/skill-assessment/quiz")}
                    >
                        Start Assessment
                        <span> →</span>
                    </button>
                </div>

            </div>
        </div>
    );
}
