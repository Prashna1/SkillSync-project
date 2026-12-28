
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    getQuizQuestions,
    startQuizAttempt,
    submitQuizAttempt
} from "../../services/api";
import "./QuizPage.css";

const TOTAL_QUESTIONS = 20;

// TEMPORARY TEST TIMER: 1 minute.
// Restore to 25 * 60 after testing.
const TIME_LIMIT_SECONDS = 60;

export default function QuizPage() {
    const navigate = useNavigate();

    const [questions, setQuestions] = useState([]);
    const [attemptId, setAttemptId] = useState(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(TIME_LIMIT_SECONDS);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState("");

    const submissionLock = useRef(false);
    const autoSubmitTriggered = useRef(false);

    // Load questions and start an assessment attempt.
    useEffect(() => {
        let active = true;

        const initializeAssessment = async () => {
            try {
                setLoading(true);
                setError("");

                const questionData = await getQuizQuestions();

                if (
                    !questionData.questions ||
                    questionData.questions.length !== TOTAL_QUESTIONS
                ) {
                    throw new Error(
                        "The assessment must contain exactly 20 questions."
                    );
                }

                const formattedQuestions = questionData.questions.map(q => ({
                    id: q.question_id,
                    category: q.category,
                    difficulty: q.difficulty,
                    question: q.question_text,
                    options: [
                        q.option_a,
                        q.option_b,
                        q.option_c,
                        q.option_d
                    ]
                }));

                const attemptData = await startQuizAttempt();

                if (!active) return;

                setQuestions(formattedQuestions);
                setAttemptId(attemptData.attempt_id);
                setTimeLeft(TIME_LIMIT_SECONDS);
            } catch (err) {
                if (active) {
                    setError(
                        err.message || "Unable to start the assessment."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        initializeAssessment();

        return () => {
            active = false;
        };
    }, []);

    // Submit assessment manually or automatically.
    const handleSubmit = useCallback(async (automatic = false) => {
        if (
            submitted ||
            submissionLock.current ||
            !attemptId ||
            questions.length !== TOTAL_QUESTIONS
        ) {
            return;
        }

        if (!automatic) {
            const confirmed = window.confirm(
                "Are you sure you want to submit your assessment?"
            );

            if (!confirmed) return;
        }

        submissionLock.current = true;
        setSubmitting(true);
        setError("");

        try {
            const formattedAnswers = questions.map(question => ({
                question_id: question.id,
                selected_answer:
                    answers[question.id] === undefined
                        ? null
                        : String.fromCharCode(
                            65 + answers[question.id]
                        )
            }));

            const response = await submitQuizAttempt(
                attemptId,
                formattedAnswers,
                automatic
            );

            setSubmitted(true);

            navigate("/skill-assessment/result", {
                replace: true,
                state: {
                    result: response.result,
                    review: response.review,
                    attemptId,
                    automatic
                }
            });
        } catch (err) {
            setError(
                err.message || "Failed to submit your assessment."
            );

            submissionLock.current = false;
            setSubmitting(false);
        }
    }, [answers, attemptId, navigate, questions, submitted]);

    // Countdown and automatic submission.
    useEffect(() => {
        if (
            loading ||
            submitted ||
            submitting ||
            questions.length !== TOTAL_QUESTIONS ||
            !attemptId
        ) {
            return;
        }

        if (timeLeft <= 0) {
            if (!autoSubmitTriggered.current) {
                autoSubmitTriggered.current = true;
                handleSubmit(true);
            }

            return;
        }

        const timer = setTimeout(() => {
            setTimeLeft(previous => Math.max(0, previous - 1));
        }, 1000);

        return () => clearTimeout(timer);
    }, [
        timeLeft,
        loading,
        submitted,
        submitting,
        questions.length,
        attemptId,
        handleSubmit
    ]);

    if (loading) {
        return (
            <div className="quiz-page">
                <div className="quiz-container">
                    <div className="question-card">
                        <h2>Preparing Your Assessment...</h2>
                        <p>Please wait while we load your questions.</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error && questions.length === 0) {
        return (
            <div className="quiz-page">
                <div className="quiz-container">
                    <div className="question-card">
                        <h2>Unable to Load Assessment</h2>
                        <p>{error}</p>

                        <button
                            type="button"
                            className="previous-btn"
                            onClick={() => navigate("/skill-assessment")}
                        >
                            Back to Assessment
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (questions.length !== TOTAL_QUESTIONS || !attemptId) {
        return null;
    }

    const currentQuestion = questions[currentIndex];
    const answeredCount = Object.keys(answers).length;

    const selectAnswer = (optionIndex) => {
        if (submitted || submitting) return;

        setAnswers(previous => ({
            ...previous,
            [currentQuestion.id]: optionIndex
        }));
    };

    const goToQuestion = (index) => {
        if (
            index >= 0 &&
            index < questions.length &&
            !submitting
        ) {
            setCurrentIndex(index);
        }
    };

    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${String(minutes).padStart(2, "0")}:${String(
            remainingSeconds
        ).padStart(2, "0")}`;
    };

    return (
        <div className="quiz-page">
            <div className="quiz-container">

                <header className="quiz-header">
                    <div>
                        <span className="quiz-label">
                            SKILLSYNC ASSESSMENT
                        </span>

                        <h1>Technical Skills Assessment</h1>

                        <p>
                            Answer all questions to complete your assessment.
                        </p>
                    </div>

                    <div
                        className={`quiz-timer ${
                            timeLeft <= 30 ? "timer-warning" : ""
                        }`}
                    >
                        <span>Time Remaining</span>
                        <strong>{formatTime(timeLeft)}</strong>
                    </div>
                </header>

                <div className="quiz-progress">
                    <div className="quiz-progress-info">
                        <span>Assessment Progress</span>
                        <strong>{answeredCount} / 20 answered</strong>
                    </div>

                    <div className="quiz-progress-track">
                        <div
                            className="quiz-progress-fill"
                            style={{
                                width: `${
                                    (answeredCount / questions.length) * 100
                                }%`
                            }}
                        />
                    </div>
                </div>

                {error && (
                    <div className="question-card" role="alert">
                        <p>{error}</p>
                    </div>
                )}

                <div className="quiz-layout">

                    <main className="question-card">
                        <div className="question-meta">
                            <span>
                                Question {currentIndex + 1} of 20
                            </span>

                            <div>
                                <span className="question-category">
                                    {currentQuestion.category}
                                </span>

                                <span
                                    className={`difficulty-tag ${currentQuestion.difficulty.toLowerCase()}`}
                                >
                                    {currentQuestion.difficulty}
                                </span>
                            </div>
                        </div>

                        <h2>{currentQuestion.question}</h2>

                        <div className="answer-options">
                            {currentQuestion.options.map((option, index) => (
                                <button
                                    type="button"
                                    key={index}
                                    className={`answer-option ${
                                        answers[currentQuestion.id] === index
                                            ? "selected"
                                            : ""
                                    }`}
                                    onClick={() => selectAnswer(index)}
                                    disabled={submitting}
                                >
                                    <span className="option-letter">
                                        {String.fromCharCode(65 + index)}
                                    </span>

                                    <span>{option}</span>
                                </button>
                            ))}
                        </div>

                        <div className="question-navigation">
                            <button
                                type="button"
                                className="previous-btn"
                                onClick={() => goToQuestion(currentIndex - 1)}
                                disabled={
                                    currentIndex === 0 || submitting
                                }
                            >
                                Previous
                            </button>

                            {currentIndex < questions.length - 1 ? (
                                <button
                                    type="button"
                                    className="next-btn"
                                    onClick={() => goToQuestion(currentIndex + 1)}
                                    disabled={submitting}
                                >
                                    Next
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="next-btn"
                                    onClick={() => handleSubmit(false)}
                                    disabled={submitting}
                                >
                                    {submitting
                                        ? "Submitting..."
                                        : "Submit Assessment"}
                                </button>
                            )}
                        </div>
                    </main>

                    <aside className="question-navigation-panel">
                        <h3>Question Navigator</h3>

                        <p>
                            Select any question to move directly to it.
                        </p>

                        <div className="question-number-grid">
                            {questions.map((question, index) => (
                                <button
                                    type="button"
                                    key={question.id}
                                    className={`question-number ${
                                        currentIndex === index
                                            ? "current"
                                            : ""
                                    } ${
                                        answers[question.id] !== undefined
                                            ? "answered"
                                            : ""
                                    }`}
                                    onClick={() => goToQuestion(index)}
                                    disabled={submitting}
                                    aria-label={`Go to question ${index + 1}`}
                                >
                                    {index + 1}
                                </button>
                            ))}
                        </div>

                        <div className="navigator-legend">
                            <span>
                                <i className="legend-current" />
                                Current
                            </span>

                            <span>
                                <i className="legend-answered" />
                                Answered
                            </span>

                            <span>
                                <i className="legend-unanswered" />
                                Unanswered
                            </span>
                        </div>

                        <div className="navigator-summary">
                            <p>
                                Answered: <strong>{answeredCount}</strong>
                            </p>

                            <p>
                                Remaining:{" "}
                                <strong>
                                    {questions.length - answeredCount}
                                </strong>
                            </p>
                        </div>

                        <button
                            type="button"
                            className="submit-quiz-btn"
                            onClick={() => handleSubmit(false)}
                            disabled={submitting}
                        >
                            {submitting
                                ? "Submitting..."
                                : "Submit Assessment"}
                        </button>
                    </aside>

                </div>
            </div>
        </div>
    );
}
