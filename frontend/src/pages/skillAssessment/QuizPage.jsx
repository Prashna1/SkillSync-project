import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    getQuizQuestions,
    startQuizAttempt,
    submitQuizAttempt
} from "../../services/api";
import "./QuizPage.css";

const TOTAL_QUESTIONS = 20;
const TIME_LIMIT_SECONDS = 25 * 60;

const getDraftKey = (attemptId) =>
    `skillsync-assessment-draft-${attemptId}`;

function readDraft(attemptId, questions) {
    try {
        const saved = localStorage.getItem(
            getDraftKey(attemptId)
        );

        if (!saved) {
            return {
                answers: {},
                currentIndex: 0
            };
        }

        const draft = JSON.parse(saved);
        const validAnswers = {};

        questions.forEach(question => {
            const value = draft.answers?.[question.id];

            if (
                Number.isInteger(value) &&
                value >= 0 &&
                value <= 3
            ) {
                validAnswers[question.id] = value;
            }
        });

        const currentIndex =
            Number.isInteger(draft.currentIndex) &&
            draft.currentIndex >= 0 &&
            draft.currentIndex < questions.length
                ? draft.currentIndex
                : 0;

        return {
            answers: validAnswers,
            currentIndex
        };

    } catch {
        return {
            answers: {},
            currentIndex: 0
        };
    }
}

function saveDraft(attemptId, answers, currentIndex) {
    try {
        localStorage.setItem(
            getDraftKey(attemptId),
            JSON.stringify({
                answers,
                currentIndex
            })
        );
    } catch (err) {
        console.error(
            "Unable to save assessment draft:",
            err
        );
    }
}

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
    const [resumed, setResumed] = useState(false);

    const submissionLock = useRef(false);
    const autoSubmitTriggered = useRef(false);
    const deadlineRef = useRef(null);
    const answersRef = useRef({});
    const currentIndexRef = useRef(0);

    // Load questions and start or resume an assessment.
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

                const formattedQuestions =
                    questionData.questions.map(q => ({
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

                if (!active) return;

                const attemptData = await startQuizAttempt();

                if (!active) return;

                const id = Number(attemptData.attempt_id);

                if (!Number.isInteger(id) || id <= 0) {
                    throw new Error(
                        "Invalid assessment attempt."
                    );
                }

                const remaining = Number(
                    attemptData.remaining_seconds
                );

                if (
                    !Number.isFinite(remaining) ||
                    attemptData.remaining_seconds == null
                ) {
                    throw new Error(
                        "Unable to synchronize the assessment timer."
                    );
                }

                const remainingSeconds = Math.max(
                    0,
                    Math.min(
                        TIME_LIMIT_SECONDS,
                        Math.ceil(remaining)
                    )
                );

                // Restore previously selected answers.
                const draft = attemptData.resumed
                    ? readDraft(id, formattedQuestions)
                    : {
                        answers: {},
                        currentIndex: 0
                    };

                answersRef.current = draft.answers;
                currentIndexRef.current = draft.currentIndex;

                // Establish the deadline using backend time.
                deadlineRef.current =
                    Date.now() + remainingSeconds * 1000;

                setQuestions(formattedQuestions);
                setAttemptId(id);
                setAnswers(draft.answers);
                setCurrentIndex(draft.currentIndex);
                setTimeLeft(remainingSeconds);
                setResumed(Boolean(attemptData.resumed));

                submissionLock.current = false;
                autoSubmitTriggered.current = false;

            } catch (err) {
                if (active) {
                    setError(
                        err.message ||
                        "Unable to start the assessment."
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
    const handleSubmit = useCallback(
        async (automatic = false) => {
            if (
                submitted ||
                submissionLock.current ||
                !attemptId ||
                questions.length !== TOTAL_QUESTIONS
            ) {
                return;
            }

            if (
                deadlineRef.current !== null &&
                Date.now() >= deadlineRef.current
            ) {
                automatic = true;
            }

            if (!automatic) {
                const confirmed = window.confirm(
                    "Are you sure you want to submit your assessment?"
                );

                if (!confirmed) return;
            }

            if (
                deadlineRef.current !== null &&
                Date.now() >= deadlineRef.current
            ) {
                automatic = true;
            }

            submissionLock.current = true;

            setSubmitting(true);
            setError("");

            try {
                const formattedAnswers =
                    questions.map(question => ({
                        question_id: question.id,

                        selected_answer:
                            answersRef.current[question.id] === undefined
                                ? null
                                : String.fromCharCode(
                                    65 +
                                    answersRef.current[question.id]
                                )
                    }));

                const response = await submitQuizAttempt(
                    attemptId,
                    formattedAnswers,
                    automatic
                );

                setSubmitted(true);

                // Remove the draft only after successful submission.
                try {
                    localStorage.removeItem(
                        getDraftKey(attemptId)
                    );
                } catch {
                    // Submission has already succeeded.
                }

                navigate(
                    `/skill-assessment/result/${attemptId}`,
                    {
                        replace: true,

                        state: {
                            result: response.result,
                            review: response.review,
                            attemptId,
                            automatic
                        }
                    }
                );

            } catch (err) {
                const message =
                    err.message ||
                    "Failed to submit your assessment.";

                // Handle an attempt submitted from another tab.
                if (
                    message.toLowerCase().includes(
                        "already been submitted"
                    )
                ) {
                    try {
                        localStorage.removeItem(
                            getDraftKey(attemptId)
                        );
                    } catch {
                        // Ignore storage errors.
                    }

                    setSubmitted(true);

                    navigate(
                        `/skill-assessment/result/${attemptId}`,
                        { replace: true }
                    );

                    return;
                }

                setError(message);

                submissionLock.current = false;
                setSubmitting(false);
            }
        },
        [
            attemptId,
            navigate,
            questions,
            submitted
        ]
    );

    // Keep the timer synchronized with the deadline.
    useEffect(() => {
        if (
            loading ||
            submitted ||
            !attemptId ||
            deadlineRef.current === null
        ) {
            return;
        }

        const updateTimer = () => {
            const remaining = Math.max(
                0,
                Math.ceil(
                    (deadlineRef.current - Date.now()) / 1000
                )
            );

            setTimeLeft(remaining);
        };

        updateTimer();

        const timer = setInterval(updateTimer, 250);

        window.addEventListener("focus", updateTimer);

        document.addEventListener(
            "visibilitychange",
            updateTimer
        );

        return () => {
            clearInterval(timer);

            window.removeEventListener(
                "focus",
                updateTimer
            );

            document.removeEventListener(
                "visibilitychange",
                updateTimer
            );
        };
    }, [
        loading,
        submitted,
        attemptId
    ]);

    // Automatically submit when the assessment expires.
    useEffect(() => {
        if (
            loading ||
            submitted ||
            submitting ||
            !attemptId ||
            questions.length !== TOTAL_QUESTIONS
        ) {
            return;
        }

        if (
            timeLeft <= 0 &&
            !autoSubmitTriggered.current
        ) {
            autoSubmitTriggered.current = true;

            handleSubmit(true);
        }
    }, [
        timeLeft,
        loading,
        submitted,
        submitting,
        attemptId,
        questions.length,
        handleSubmit
    ]);

    // Loading screen.
    if (loading) {
        return (
            <div className="quiz-page">
                <div className="quiz-container">
                    <div className="question-card">
                        <h2>Preparing Your Assessment...</h2>

                        <p>
                            Please wait while we load your questions.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // Error screen.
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
                            onClick={() =>
                                navigate("/skill-assessment")
                            }
                        >
                            Back to Assessment
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (
        questions.length !== TOTAL_QUESTIONS ||
        !attemptId
    ) {
        return null;
    }

    const currentQuestion = questions[currentIndex];

    const answeredCount = Object.keys(answers).length;

    const remainingCount =
        questions.length - answeredCount;

    const progressPercentage = Math.round(
        (answeredCount / questions.length) * 100
    );

    const assessmentLocked =
        submitting ||
        submitted ||
        timeLeft <= 0;

    // Select an answer and immediately save the draft.
    const selectAnswer = (optionIndex) => {
        if (
            assessmentLocked ||
            submissionLock.current ||
            Date.now() >= deadlineRef.current
        ) {
            return;
        }

        const updatedAnswers = {
            ...answersRef.current,
            [currentQuestion.id]: optionIndex
        };

        answersRef.current = updatedAnswers;

        setAnswers(updatedAnswers);

        saveDraft(
            attemptId,
            updatedAnswers,
            currentIndexRef.current
        );
    };

    // Navigate between questions and save current position.
    const goToQuestion = (index) => {
        if (
            index >= 0 &&
            index < questions.length &&
            !assessmentLocked
        ) {
            currentIndexRef.current = index;

            setCurrentIndex(index);

            saveDraft(
                attemptId,
                answersRef.current,
                index
            );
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
                            {resumed
                                ? "Your unfinished assessment has been resumed."
                                : "Answer all questions to complete your assessment."}
                        </p>
                    </div>

                    <div
                        className={`quiz-timer ${
                            timeLeft <= 30
                                ? "timer-warning"
                                : ""
                        }`}
                    >
                        <span>Time Remaining</span>

                        <strong>
                            {formatTime(timeLeft)}
                        </strong>
                    </div>
                </header>

                <div className="quiz-progress">
                    <div className="quiz-progress-info">
                        <span>Assessment Progress</span>

                        <strong>
                            {answeredCount} / 20 answered
                        </strong>
                    </div>

                    <div className="quiz-progress-track">
                        <div
                            className="quiz-progress-fill"
                            style={{
                                width: `${progressPercentage}%`
                            }}
                        />
                    </div>
                </div>

                {error && (
                    <div
                        className="quiz-progress"
                        role="alert"
                    >
                        <p style={{ color: "#dc2626" }}>
                            {error}
                        </p>

                        {timeLeft <= 0 && !submitting && (
                            <button
                                type="button"
                                className="next-btn"
                                onClick={() => handleSubmit(true)}
                            >
                                Retry Submission
                            </button>
                        )}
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
                                    className={`difficulty-tag ${
                                        String(
                                            currentQuestion.difficulty || ""
                                        ).toLowerCase()
                                    }`}
                                >
                                    {currentQuestion.difficulty}
                                </span>
                            </div>
                        </div>

                        <h2>{currentQuestion.question}</h2>

                        <div className="answer-options">
                            {currentQuestion.options.map(
                                (option, index) => (
                                    <button
                                        type="button"
                                        key={index}
                                        className={`answer-option ${
                                            answers[currentQuestion.id] === index
                                                ? "selected"
                                                : ""
                                        }`}
                                        onClick={() =>
                                            selectAnswer(index)
                                        }
                                        disabled={assessmentLocked}
                                        aria-pressed={
                                            answers[currentQuestion.id] === index
                                        }
                                    >
                                        <span className="option-letter">
                                            {String.fromCharCode(
                                                65 + index
                                            )}
                                        </span>

                                        <span>{option}</span>
                                    </button>
                                )
                            )}
                        </div>

                        <div className="question-navigation">
                            <button
                                type="button"
                                className="previous-btn"
                                onClick={() =>
                                    goToQuestion(currentIndex - 1)
                                }
                                disabled={
                                    currentIndex === 0 ||
                                    assessmentLocked
                                }
                            >
                                Previous
                            </button>

                            {currentIndex < questions.length - 1 ? (
                                <button
                                    type="button"
                                    className="next-btn"
                                    onClick={() =>
                                        goToQuestion(currentIndex + 1)
                                    }
                                    disabled={assessmentLocked}
                                >
                                    Next
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    className="next-btn"
                                    onClick={() =>
                                        handleSubmit(false)
                                    }
                                    disabled={assessmentLocked}
                                >
                                    {submitting
                                        ? "Submitting..."
                                        : "Submit Assessment"}
                                </button>
                            )}
                        </div>

                    </main>

                    <aside className="question-navigation-panel">

                        <div className="qn-header">
                            <div className="qn-header-icon">
                                <svg viewBox="0 0 24 24">
                                    <rect
                                        x="5"
                                        y="4"
                                        width="14"
                                        height="17"
                                        rx="2"
                                    />

                                    <path d="M9 4V2h6v2M9 9h6M9 13h6M9 17h4" />
                                </svg>
                            </div>

                            <div>
                                <h3>Question Navigator</h3>

                                <p>
                                    Select a question to navigate
                                </p>
                            </div>
                        </div>

                        <div className="question-number-grid">
                            {questions.map((question, index) => (
                                <button
                                    type="button"
                                    key={question.id}
                                    className={`question-number ${
                                        currentIndex === index
                                            ? "current"
                                            : answers[question.id] !== undefined
                                            ? "answered"
                                            : "unanswered"
                                    }`}
                                    onClick={() =>
                                        goToQuestion(index)
                                    }
                                    disabled={assessmentLocked}
                                    aria-current={
                                        currentIndex === index
                                            ? "step"
                                            : undefined
                                    }
                                    aria-label={`Go to question ${index + 1}`}
                                >
                                    {String(index + 1).padStart(
                                        2,
                                        "0"
                                    )}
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

                        <div className="qn-progress-section">

                            <div className="qn-progress-heading">
                                <h4>Assessment Progress</h4>

                                <strong>
                                    {progressPercentage}%
                                </strong>
                            </div>

                            <div
                                className="qn-progress-track"
                                role="progressbar"
                                aria-label="Assessment completion"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={progressPercentage}
                            >
                                <div
                                    className="qn-progress-fill"
                                    style={{
                                        width: `${progressPercentage}%`
                                    }}
                                />
                            </div>

                        </div>

                        <div className="navigator-summary">

                            <div className="qn-stat qn-answered">
                                <svg viewBox="0 0 24 24">
                                    <circle
                                        cx="12"
                                        cy="12"
                                        r="9"
                                    />

                                    <path d="m8 12 3 3 5-6" />
                                </svg>

                                <strong>
                                    {answeredCount}
                                </strong>

                                <span>Answered</span>
                            </div>

                            <div className="qn-stat qn-remaining">
                                <svg viewBox="0 0 24 24">
                                    <circle
                                        cx="12"
                                        cy="12"
                                        r="9"
                                    />

                                    <path d="M12 7v5l3 2" />
                                </svg>

                                <strong>
                                    {String(
                                        remainingCount
                                    ).padStart(2, "0")}
                                </strong>

                                <span>Remaining</span>
                            </div>

                        </div>

                        <button
                            type="button"
                            className="submit-quiz-btn"
                            onClick={() =>
                                handleSubmit(false)
                            }
                            disabled={assessmentLocked}
                        >
                            <svg viewBox="0 0 24 24">
                                <rect
                                    x="5"
                                    y="4"
                                    width="14"
                                    height="17"
                                    rx="2"
                                />

                                <path d="M9 4V2h6v2M9 13l2 2 4-5" />
                            </svg>

                            {submitting
                                ? "Submitting..."
                                : "Submit Assessment"}
                        </button>

                        <p className="qn-submit-note">
                            Review your answers before submitting.
                        </p>

                    </aside>

                </div>
            </div>
        </div>
    );
}