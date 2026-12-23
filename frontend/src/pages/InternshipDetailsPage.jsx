
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getInternshipById,
  getStudentProfile,
  getToken,
  applyForInternship,
  saveInternship,
  getMySavedInternships,
  removeSavedInternship,
} from "../services/api";
import "./InternshipDetailsPage.css";

export default function InternshipDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [role, setRole] = useState("");

  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");

  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  // LOAD INTERNSHIP AND CHECK USER ROLE
  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }

    const loadInternship = async () => {
      try {
        setLoading(true);
        setError("");

        const profileResponse = await getStudentProfile();
        const currentRole = profileResponse.student?.role;

        setRole(currentRole || "");

        const internshipResponse = await getInternshipById(id);
        setInternship(internshipResponse.internship);

        // Only students can access saved internship features
        if (currentRole === "Student") {
          const savedResponse = await getMySavedInternships();
          const savedList = savedResponse.savedInternships || [];

          const alreadySaved = savedList.some(
            (item) => Number(item.internship_id) === Number(id)
          );

          setIsSaved(alreadySaved);
        }
      } catch (err) {
        setError(err.message || "Unable to load internship.");
      } finally {
        setLoading(false);
      }
    };

    loadInternship();
  }, [id, navigate]);

  // SAVE OR REMOVE INTERNSHIP
  const handleSaveInternship = async () => {
    if (role !== "Student") return;

    try {
      setSaving(true);
      setSaveError("");
      setSaveMessage("");

      if (isSaved) {
        const response = await removeSavedInternship(id);
        setIsSaved(false);
        setSaveMessage(
          response.message || "Internship removed from saved list."
        );
      } else {
        const response = await saveInternship(id);
        setIsSaved(true);
        setSaveMessage(
          response.message || "Internship saved successfully!"
        );
      }
    } catch (err) {
      setSaveError(err.message || "Unable to update saved internship.");
    } finally {
      setSaving(false);
    }
  };

  // APPLY FOR INTERNSHIP
  const handleApply = async (e) => {
    e.preventDefault();

    if (role !== "Student") return;

    if (!coverLetter.trim()) {
      setApplicationError("Please enter your cover letter.");
      return;
    }

    try {
      setSubmitting(true);
      setApplicationError("");
      setApplicationMessage("");

      const response = await applyForInternship(id, coverLetter.trim());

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

          {saveMessage && (
            <div className="alert alert-success">
              {saveMessage}
            </div>
          )}

          {saveError && (
            <div className="alert alert-error">
              {saveError}
            </div>
          )}

          {role === "Student" && showApplicationForm && (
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

          {role === "Student" && (
            <div className="details-actions">
              <button
                className="details-save"
                onClick={handleSaveInternship}
                disabled={saving}
              >
                {saving
                  ? "Please wait..."
                  : isSaved
                    ? "♥ Saved (Remove)"
                    : "♡ Save Internship"}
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
          )}

          {applicationMessage && role === "Student" && (
            <button
              className="details-back"
              onClick={() => navigate("/my-applications")}
            >
              View My Applications →
            </button>
          )}

          {role === "Admin" && (
            <div className="details-admin-notice">
              You are viewing this internship as an administrator.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
