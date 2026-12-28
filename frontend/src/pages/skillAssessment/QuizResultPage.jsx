
import { useLocation, useNavigate } from "react-router-dom";
import "./QuizResultPage.css";

export default function QuizResultPage() {
    const location = useLocation();
    const navigate = useNavigate();

    const { result, review, automatic } = location.state || {};

    if (!result || !Array.isArray(review)) {
        return (
            <div className="result-page">
                <div className="result-container">
                    <h1>Assessment Result Not Available</h1>
                    <p>
                        Please complete an assessment before viewing your results.
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate("/skill-assessment")}
                    >
                        Back to Skill Assessment
                    </button>
                </div>
            </div>
        );
    }

    const score = Number(result.total_score);
    const totalQuestions = Number(result.correct_answers) +
        Number(result.incorrect_answers);

    const percentage = Number(result.percentage);

    const categoryScores = result.category_scores || {};

    let performance = "Needs Improvement";
    let performanceMessage =
        "Keep practising. You can improve with regular learning.";

    if (percentage >= 80) {
        performance = "Excellent";
        performanceMessage =
            "Excellent work! You have demonstrated strong technical knowledge.";
    } else if (percentage >= 60) {
        performance = "Good";
        performanceMessage =
            "Good job! You have a solid foundation and room to grow.";
    } else if (percentage >= 40) {
        performance = "Average";
        performanceMessage =
            "You are making progress. Review the explanations and keep practising.";
    }

    const getAnswerLabel = (question, answer) => {
        if (!answer) {
            return "Not answered";
        }

        const optionIndex = ["A", "B", "C", "D"].indexOf(answer);

        return optionIndex >= 0
            ? question.options[optionIndex]
            : "Not answered";
    };

    return (
        <div className="result-page">
            <div className="result-container">

                <header className="result-header">
                    <span className="result-label">
                        SKILLSYNC ASSESSMENT
                    </span>

                    <h1>Assessment Completed!</h1>

                    <p>
                        {automatic
                            ? "Your assessment was submitted automatically when the timer expired."
                            : "Your assessment has been submitted successfully."}
                    </p>
                </header>

                <section className="result-score-section">
                    <div
                        className="score-circle"
                        style={{
                            "--score": `${percentage}%`
                        }}
                    >
                        <div className="score-circle-inner">
                            <strong>{percentage}%</strong>
                            <span>Your Score</span>
                        </div>
                    </div>

                    <div className="score-details">
                        <h2>{performance}</h2>
                        <p>{performanceMessage}</p>

                        <div className="score-statistics">
                            <div>
                                <strong>{score}</strong>
                                <span>Correct</span>
                            </div>

                            <div>
                                <strong>
                                    {result.incorrect_answers}
                                </strong>
                                <span>Incorrect / Unanswered</span>
                            </div>

                            <div>
                                <strong>{totalQuestions}</strong>
                                <span>Total Questions</span>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="result-section">
                    <h2>Category Performance</h2>

                    <p className="result-section-description">
                        Your performance across the five technical categories.
                    </p>

                    <div className="category-results">
                        {Object.entries(categoryScores).map(
                            ([category, data]) => {
                                const categoryPercentage =
                                    Number(data.percentage) ||
                                    (data.total > 0
                                        ? (data.correct / data.total) * 100
                                        : 0);

                                return (
                                    <div
                                        className="category-result-card"
                                        key={category}
                                    >
                                        <div className="category-result-heading">
                                            <h3>{category}</h3>

                                            <span>
                                                {data.correct} / {data.total}
                                            </span>
                                        </div>

                                        <div className="category-progress-track">
                                            <div
                                                className="category-progress-fill"
                                                style={{
                                                    width: `${categoryPercentage}%`
                                                }}
                                            />
                                        </div>

                                        <span className="category-percentage">
                                            {categoryPercentage.toFixed(0)}%
                                        </span>
                                    </div>
                                );
                            }
                        )}
                    </div>
                </section>

                <section className="result-section">
                    <h2>Answer Review</h2>

                    <p className="result-section-description">
                        Review each question, your selected answer, and the correct answer.
                    </p>

                    <div className="answer-review-list">
                        {review.map((question, index) => (
                            <article
                                className={`answer-review-card ${
                                    question.is_correct
                                        ? "review-correct"
                                        : "review-incorrect"
                                }`}
                                key={question.question_id}
                            >
                                <div className="review-heading">
                                    <span>
                                        Question {index + 1}
                                    </span>

                                    <span
                                        className={`review-status ${
                                            question.is_correct
                                                ? "status-correct"
                                                : "status-incorrect"
                                        }`}
                                    >
                                        {question.is_correct
                                            ? "Correct"
                                            : question.selected_answer
                                                ? "Incorrect"
                                                : "Not Answered"}
                                    </span>
                                </div>

                                <h3>{question.question}</h3>

                                <div className="review-answer">
                                    <span>Your Answer</span>
                                    <p>
                                        {getAnswerLabel(
                                            question,
                                            question.selected_answer
                                        )}
                                    </p>
                                </div>

                                {!question.is_correct && (
                                    <div className="review-correct-answer">
                                        <span>Correct Answer</span>
                                        <p>
                                            {getAnswerLabel(
                                                question,
                                                question.correct_answer
                                            )}
                                        </p>
                                    </div>
                                )}

                                <div className="review-explanation">
                                    <strong>Explanation</strong>
                                    <p>
                                        {question.explanation ||
                                            "No explanation available."}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <div className="result-actions">
                    <button
                        type="button"
                        className="retake-btn"
                        onClick={() => navigate("/skill-assessment")}
                    >
                        Retake Assessment
                    </button>

                    <button
                        type="button"
                        className="result-dashboard-btn"
                        onClick={() => navigate("/dashboard")}
                    >
                        Back to Dashboard
                    </button>
                </div>

            </div>
        </div>
    );
}
