import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    saveInternship,
    removeSavedInternship,
    applyForInternship
} from "../services/api";

export default function RecommendationActions({
    internshipId,
    isSaved,
    isApplied,
    statusReady,
    onSavedChange,
    onApplied
}) {
    const [saving, setSaving] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [coverLetter, setCoverLetter] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const saveLock = useRef(false);
    const applyLock = useRef(false);

    const handleSave = async () => {
        if (saveLock.current || !statusReady) return;

        saveLock.current = true;

        try {
            setSaving(true);
            setError("");
            setMessage("");

            if (isSaved) {
                const response =
                    await removeSavedInternship(internshipId);

                onSavedChange(internshipId, false);

                setMessage(
                    response.message ||
                    "Internship removed from saved list."
                );
            } else {
                const response =
                    await saveInternship(internshipId);

                onSavedChange(internshipId, true);

                setMessage(
                    response.message ||
                    "Internship saved successfully."
                );
            }
        } catch (err) {
            setError(
                err.message || "Unable to update saved internship."
            );
        } finally {
            setSaving(false);
            saveLock.current = false;
        }
    };

    const handleApply = async (event) => {
        event.preventDefault();

        if (
            applyLock.current ||
            isApplied ||
            !statusReady
        ) return;

        if (!coverLetter.trim()) {
            setError("Please enter your cover letter.");
            return;
        }

        applyLock.current = true;

        try {
            setSubmitting(true);
            setError("");
            setMessage("");

            const response = await applyForInternship(
                internshipId,
                coverLetter.trim()
            );

            onApplied(internshipId);

            setMessage(
                response.message ||
                "Application submitted successfully."
            );

            setCoverLetter("");
            setShowForm(false);

        } catch (err) {
            setError(
                err.message || "Unable to submit application."
            );
        } finally {
            setSubmitting(false);
            applyLock.current = false;
        }
    };

    return (
        <div className="recommendation-actions-wrapper">

            <div className="recommendations-card-actions">

                <button
                    type="button"
                    className="recommendations-outline-btn"
                    onClick={handleSave}
                    disabled={saving || !statusReady}
                    aria-pressed={isSaved}
                >
                    {saving
                        ? "Please wait..."
                        : isSaved
                            ? "Saved (Remove)"
                            : "Save Internship"}
                </button>

                {isApplied ? (
                    <Link
                        to="/my-applications"
                        className="recommendations-applied-btn"
                    >
                        Applied - View Application
                    </Link>
                ) : (
                    <button
                        type="button"
                        className="recommendations-primary-btn"
                        disabled={submitting || !statusReady}
                        onClick={() => {
                            setShowForm(!showForm);
                            setError("");
                            setMessage("");
                        }}
                    >
                        {showForm ? "Close Form" : "Apply Now"}
                    </button>
                )}

            </div>

            {message && (
                <div
                    className="recommendation-action-success"
                    role="status"
                >
                    {message}
                </div>
            )}

            {error && (
                <div
                    className="recommendation-action-error"
                    role="alert"
                >
                    {error}
                </div>
            )}

            {showForm && !isApplied && (
                <form
                    className="recommendation-application-form"
                    onSubmit={handleApply}
                >
                    <h3>Apply for this Internship</h3>

                    <label htmlFor={`cover-letter-${internshipId}`}>
                        Cover Letter
                    </label>

                    <textarea
                        id={`cover-letter-${internshipId}`}
                        value={coverLetter}
                        onChange={(event) =>
                            setCoverLetter(event.target.value)
                        }
                        placeholder="Introduce yourself and explain why you are interested in this internship..."
                        rows={6}
                        disabled={submitting}
                        required
                    />

                    <div className="recommendations-card-actions">

                        <button
                            type="submit"
                            className="recommendations-primary-btn"
                            disabled={submitting || !statusReady}
                        >
                            {submitting
                                ? "Submitting..."
                                : "Submit Application"}
                        </button>

                        <button
                            type="button"
                            className="recommendations-outline-btn"
                            disabled={submitting}
                            onClick={() => {
                                setShowForm(false);
                                setError("");
                            }}
                        >
                            Cancel
                        </button>

                    </div>

                </form>
            )}

        </div>
    );
}
import './RecommendationActions.css';
