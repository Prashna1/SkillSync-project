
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

  // FETCH SAVED INTERNSHIPS
  const fetchSavedInternships = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMySavedInternships();

      setInternships(response.savedInternships || []);
    } catch (err) {
      setError(
        err.message || "Unable to load your saved internships."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedInternships();
  }, []);

  // REMOVE SAVED INTERNSHIP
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

      setSuccess(
        response.message || "Internship removed successfully!"
      );
    } catch (err) {
      setError(
        err.message || "Unable to remove saved internship."
      );
    } finally {
      setRemovingId(null);
    }
  };

  // LOADING STATE
  if (loading) {
    return (
      <div className="saved-internships-loading">
        Loading your saved internships...
      </div>
    );
  }

  return (
    <div className="saved-internships-page">
      <section className="saved-internships-header">
        <span className="section-label">YOUR CAREER JOURNEY</span>

        <h1>My Saved Internships</h1>

        <p>
          Keep track of internship opportunities that interest you
          and explore them whenever you're ready.
        </p>
      </section>

      <section className="saved-internships-content">
        <h2>Saved Opportunities</h2>

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {success && (
          <div className="alert alert-success">{success}</div>
        )}

        {!error && internships.length === 0 && (
          <div className="no-saved-internships">
            <h3>No saved internships yet</h3>

            <p>
              You haven't saved any internship opportunities.
              Explore internships and save the ones you'd like
              to consider later.
            </p>

            <button
              type="button"
              className="btn"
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
                <div className="saved-internship-card-header">
                  <div>
                    <span className="saved-internship-type">
                      {internship.internship_type || "Internship"}
                    </span>

                    <h3>{internship.title}</h3>

                    <p>
                      {internship.company_name || "Company not specified"}
                    </p>
                  </div>

                  <span className="saved-heart">♥</span>
                </div>

                <div className="saved-internship-details">
                  <p>
                    <strong>Location:</strong>{" "}
                    {internship.location || "Not specified"}
                  </p>

                  <p>
                    <strong>Saved on:</strong>{" "}
                    {internship.saved_at
                      ? new Date(
                          internship.saved_at
                        ).toLocaleDateString()
                      : "Not available"}
                  </p>

                  <p>
                    <strong>Deadline:</strong>{" "}
                    {internship.application_deadline
                      ? String(
                          internship.application_deadline
                        ).slice(0, 10)
                      : "Not specified"}
                  </p>
                </div>

                <div className="saved-internship-actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={() =>
                      navigate(
                        `/internships/${internship.internship_id}`
                      )
                    }
                  >
                    View Details
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger"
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
