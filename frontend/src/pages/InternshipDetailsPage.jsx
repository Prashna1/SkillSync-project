
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getInternshipById,
  getToken,
  applyForInternship,
} from "../services/api";
import "./InternshipDetailsPage.css";

export default function InternshipDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }

    const loadInternship = async () => {
      try {
        const response = await getInternshipById(id);
        setInternship(response.internship);
      } catch (err) {
        setError(err.message || "Unable to load internship.");
      } finally {
        setLoading(false);
      }
    };

    loadInternship();
  }, [id, navigate]);

  const handleApply = async (e) => {
    e.preventDefault();

    if (!coverLetter.trim()) {
      setApplicationError("Please enter your cover letter.");
      return;
    }

    try {
      setSubmitting(true);
      setApplicationError("");
      setApplicationMessage("");

      const response = await applyForInternship(
        id,
        coverLetter.trim()
      );

      setApplicationMessage(
        response.message || "Application submitted successfully!"
      );

      setCoverLetter("");
      setShowApplicationForm(false);
    } catch (err) {
      setApplicationError(
        err.message || "Unable to submit your application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="details-loading">Loading internship...</div>;
  }

  if (error || !internship) {
    return (
      <div className="details-error">
        <h2>Internship Not Found</h2>
        <p>{error || "This internship is unavailable."}</p>
        <button onClick={() => navigate("/internships")}>
          Back to Internships
        </button>
      </div>
    );
  }

  const skills = internship.required_skills
    ? internship.required_skills
        .split(/[,;]+/)
        .map((skill) => skill.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="details-page">
      <div className="details-container">
        <button
          className="details-back"
          onClick={() => navigate("/internships")}
        >
          ← Back to Internships
        </button>

        <div className="details-card">
          <div className="details-header">
            <div className="details-logo">
              {internship.company_name?.charAt(0).toUpperCase() || "C"}
            </div>

            <div>
              <span className="details-type">
                {internship.internship_type || "Internship"}
              </span>
              <h1>{internship.title}</h1>
              <p>{internship.company_name}</p>
            </div>
          </div>

          <hr />

          <div className="details-info">
            <div>
              <span>📍</span>
              <small>Location</small>
              <strong>{internship.location || "Not specified"}</strong>
            </div>

            <div>
              <span>💼</span>
              <small>Internship Type</small>
              <strong>
                {internship.internship_type || "Not specified"}
              </strong>
            </div>

            <div>
              <span>📅</span>
              <small>Application Deadline</small>
              <strong>
                {internship.application_deadline
                  ? String(internship.application_deadline).slice(0, 10)
                  : "Not specified"}
              </strong>
            </div>
          </div>

          <hr />

          <section className="details-section">
            <h2>About the Internship</h2>
            <p className="details-description">
              {internship.description || "No description provided."}
            </p>
          </section>

          <section className="details-section">
            <h2>Required Skills</h2>
            <div className="details-skills">
              {skills.length > 0 ? (
                skills.map((skill, index) => (
                  <span key={index}>{skill}</span>
                ))
              ) : (
                <p>No specific skills listed.</p>
              )}
            </div>
          </section>

          <section className="details-section">
            <h2>Internship Information</h2>
            <p>
              <strong>Company:</strong> {internship.company_name}
            </p>
            <p>
              <strong>Location:</strong>{" "}
              {internship.location || "Not specified"}
            </p>
            <p>
              <strong>Type:</strong>{" "}
              {internship.internship_type || "Not specified"}
            </p>
          </section>

          {applicationMessage && (
            <div className="alert alert-success">
              {applicationMessage}
            </div>
          )}

          {applicationError && (
            <div className="alert alert-error">
              {applicationError}
            </div>
          )}

          {showApplicationForm && (
            <form className="application-form" onSubmit={handleApply}>
              <h2>Apply for this Internship</h2>

              <label htmlFor="coverLetter">Cover Letter</label>

              <textarea
                id="coverLetter"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Introduce yourself and explain why you are interested in this internship..."
                rows="6"
                required
              />

              <button
                type="submit"
                className="details-apply"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </button>

              <button
                type="button"
                className="details-save"
                onClick={() => {
                  setShowApplicationForm(false);
                  setApplicationError("");
                }}
                disabled={submitting}
              >
                Cancel
              </button>
            </form>
          )}

          <div className="details-actions">
            <button
              className="details-save"
              onClick={() =>
                window.alert("Save functionality is not connected yet.")
              }
            >
              ♡ Save Internship
            </button>

            {!showApplicationForm && (
              <button
                className="details-apply"
                onClick={() => {
                  setApplicationError("");
                  setApplicationMessage("");
                  setShowApplicationForm(true);
                }}
              >
                Apply Now →
              </button>
            )}
          </div>

          {applicationMessage && (
            <button
              className="details-back"
              onClick={() => navigate("/my-applications")}
            >
              View My Applications →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
