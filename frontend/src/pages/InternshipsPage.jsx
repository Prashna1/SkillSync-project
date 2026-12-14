
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllInternships } from "../services/api";
import "./InternshipsPage.css";

function InternshipsPage() {
  const navigate = useNavigate();

  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all internships from backend
  useEffect(() => {
    const fetchInternships = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAllInternships();

        setInternships(response.internships || []);
      } catch (err) {
        setError(err.message || "Unable to load internships.");
      } finally {
        setLoading(false);
      }
    };

    fetchInternships();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="internship-loading">
        Loading opportunities...
      </div>
    );
  }

  return (
    <div className="internships-page">

      {/* HERO SECTION */}
      <section className="internship-hero">
        <div className="internship-hero-content">

          <span className="hero-tag">
            BUILD YOUR FUTURE
          </span>

          <h1>Find Your Perfect Internship</h1>

          <p>
            Explore opportunities, gain practical experience,
            and take the next step in your career.
          </p>

          <a
            href="#available-internships"
            className="hero-button"
          >
            Explore Opportunities
          </a>

        </div>
      </section>

      {/* INTERNSHIP LIST SECTION */}
      <section
        className="internship-list-section"
        id="available-internships"
      >

        <div className="internship-section-heading">

          <div>
            <span className="section-label">
              OPPORTUNITIES
            </span>

            <h2>Available Internships</h2>

            <p>
              Discover opportunities that match your career goals.
            </p>
          </div>

          <span className="internship-count">
            {internships.length} Opportunities
          </span>

        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {/* NO INTERNSHIPS */}
        {!error && internships.length === 0 && (
          <div className="no-internships">
            <h3>No internships available yet</h3>

            <p>
              Please check back later for new opportunities.
            </p>
          </div>
        )}

        {/* INTERNSHIP CARDS */}
        {!error && internships.length > 0 && (
          <div className="internship-card-grid">

            {internships.map((internship) => (

              <article
                className="modern-internship-card"
                key={internship.internship_id}
              >

                {/* CARD TOP */}
                <div className="internship-card-top">

                  <span className="company-icon">
                    {internship.company_name
                      ?.charAt(0)
                      .toUpperCase() || "C"}
                  </span>

                  <span className="job-type">
                    {internship.internship_type || "Internship"}
                  </span>

                </div>

                {/* TITLE */}
                <h3>{internship.title}</h3>

                {/* COMPANY */}
                <p className="company-name">
                  {internship.company_name}
                </p>

                {/* DESCRIPTION */}
                <p className="job-description">
                  {internship.description}
                </p>

                {/* JOB INFORMATION */}
                <div className="job-information">

                  <p>
                    <span>📍</span>
                    {internship.location || "Location not specified"}
                  </p>

                  <p>
                    <span>🗓️</span>
                    Deadline:{" "}
                    {internship.application_deadline
                      ? String(internship.application_deadline).slice(0, 10)
                      : "Not specified"}
                  </p>

                </div>

                {/* REQUIRED SKILLS */}
                <div className="job-skills">

                  <strong>Required Skills</strong>

                  <p>
                    {internship.required_skills || "Not specified"}
                  </p>

                </div>

                {/* VIEW DETAILS BUTTON */}
                <button
                  type="button"
                  className="view-details-button"
                  onClick={() =>
                    navigate(`/internships/${internship.internship_id}`)
                  }
                >
                  View Details
                  <span>→</span>
                </button>

              </article>

            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default InternshipsPage;
