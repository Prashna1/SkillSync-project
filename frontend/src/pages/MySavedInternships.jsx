
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMySavedInternships,
  removeSavedInternship,
} from "../services/api";
import "./MySavedInternships.css";

function MySavedInternships() {
  const navigate = useNavigate();

  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [removingId, setRemovingId] = useState(null);

  const fetchSavedInternships = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMySavedInternships();
      setInternships(response.savedInternships || []);
    } catch (err) {
      setError(err.message || "Unable to load your saved internships.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedInternships();
  }, []);

  const handleRemove = async (internshipId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this internship from your saved list?"
    );

    if (!confirmed) return;

    try {
      setRemovingId(internshipId);
      setError("");
      setSuccess("");

      const response = await removeSavedInternship(internshipId);

      setInternships((previous) =>
        previous.filter(
          (internship) =>
            Number(internship.internship_id) !== Number(internshipId)
        )
      );

      setSuccess(response.message || "Internship removed successfully!");
    } catch (err) {
      setError(err.message || "Unable to remove saved internship.");
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <div className="saved-internships-loading">
        <div className="saved-spinner"></div>
        <p>Loading your saved internships...</p>
      </div>
    );
  }

  return (
    <div className="saved-internships-page">
      <section className="saved-internships-hero">
        <div className="saved-hero-content">
          <span className="section-label">YOUR CAREER JOURNEY</span>

          <h1>My Saved Internships</h1>

          <p>
            Keep track of opportunities that interest you.
            Your next career opportunity could be waiting here.
          </p>

          <div className="saved-summary">
            <div>
              <strong>{internships.length}</strong>
              <span>Saved Opportunities</span>
            </div>
            <div>
              <strong>♥</strong>
              <span>Your Shortlist</span>
            </div>
          </div>
        </div>

        <div className="saved-hero-image">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900&auto=format&fit=crop"
            alt="Professionals collaborating at work"
          />
        </div>
      </section>

      <section className="saved-internships-content">
        <div className="saved-section-heading">
          <div>
            <span>YOUR COLLECTION</span>
            <h2>Saved Opportunities</h2>
          </div>

          <p>{internships.length} internships saved</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {!error && internships.length === 0 && (
          <div className="no-saved-internships">
            <div className="empty-saved-icon">♥</div>

            <h3>No saved internships yet</h3>

            <p>
              You haven't saved any internship opportunities.
              Explore available internships and save the ones
              you'd like to consider later.
            </p>

            <button
              type="button"
              className="saved-explore-button"
              onClick={() => navigate("/internships")}
            >
              Explore Internships
            </button>
          </div>
        )}

        {!error && internships.length > 0 && (
          <div className="saved-internships-grid">
            {internships.map((internship) => (
              <article
                className="saved-internship-card"
                key={internship.saved_id}
              >
                <div className="saved-card-top">
                  <span className="saved-internship-type">
                    {internship.internship_type || "Internship"}
                  </span>

                  <span className="saved-heart" aria-label="Saved">
                    ♥
                  </span>
                </div>

                <div className="saved-card-title">
                  <h3>{internship.title}</h3>
                  <p>
                    {internship.company_name || "Company not specified"}
                  </p>
                </div>

                <div className="saved-internship-details">
                  <div>
                    <span>LOCATION</span>
                    <strong>
                      {internship.location || "Not specified"}
                    </strong>
                  </div>

                  <div>
                    <span>SAVED ON</span>
                    <strong>
                      {internship.saved_at
                        ? new Date(internship.saved_at).toLocaleDateString()
                        : "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>APPLICATION DEADLINE</span>
                    <strong>
                      {internship.application_deadline
                        ? String(internship.application_deadline).slice(0, 10)
                        : "Not specified"}
                    </strong>
                  </div>
                </div>

                <div className="saved-internship-actions">
                  <button
                    type="button"
                    className="saved-view-button"
                    onClick={() =>
                      navigate(`/internships/${internship.internship_id}`)
                    }
                  >
                    View Details
                  </button>

                  <button
                    type="button"
                    className="saved-remove-button"
                    onClick={() =>
                      handleRemove(internship.internship_id)
                    }
                    disabled={removingId !== null}
                  >
                    {removingId === internship.internship_id
                      ? "Removing..."
                      : "Remove"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default MySavedInternships;
