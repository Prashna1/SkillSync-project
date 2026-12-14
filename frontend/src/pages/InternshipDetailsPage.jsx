
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getInternshipById,
  getToken,
} from "../services/api";
import "./InternshipDetailsPage.css";

export default function InternshipDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

          <div className="details-actions">
            <button
              className="details-save"
              onClick={() =>
                window.alert("Save functionality is not connected yet.")
              }
            >
              ♡ Save Internship
            </button>

            <button
              className="details-apply"
              onClick={() =>
                window.alert("Application functionality is not connected yet.")
              }
            >
              Apply Now →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
