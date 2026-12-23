
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllInternships } from "../services/api";
import "./InternshipsPage.css";

function InternshipsPage() {
  const navigate = useNavigate();

  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

          <h1>
            Find Your Perfect Internship
          </h1>

          <p>
            Explore exciting opportunities, develop practical skills,
            gain real-world experience, and take the next step
            towards your dream career.
          </p>

          <a
            href="#available-internships"
            className="hero-button"
          >
            Explore Opportunities →
          </a>
        </div>

        <div className="internship-hero-image">
          <img
            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900&auto=format&fit=crop"
            alt="University students collaborating and learning"
          />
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
              EXPLORE CAREER OPPORTUNITIES
            </span>

            <h2>Available Internships</h2>

            <p>
              Discover opportunities that match your interests
              and career goals.
            </p>
          </div>

          <span className="internship-count">
            {internships.length} Opportunities
          </span>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {!error && internships.length === 0 && (
          <div className="no-internships">
            <h3>No internships available yet</h3>
            <p>
              Please check back later for new opportunities.
            </p>
          </div>
        )}

        {!error && internships.length > 0 && (
          <div className="internship-card-grid">

            {internships.map((internship) => (
              <article
                className="modern-internship-card"
                key={internship.internship_id}
              >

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

                <h3>{internship.title}</h3>

                <p className="company-name">
                  {internship.company_name}
                </p>

                <p className="job-description">
                  {internship.description}
                </p>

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

                <div className="job-skills">
                  <strong>Required Skills</strong>
                  <p>
                    {internship.required_skills || "Not specified"}
                  </p>
                </div>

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
