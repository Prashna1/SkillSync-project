
import { useEffect, useState } from "react";
import {
  getMyApplications,
  withdrawApplication,
} from "../services/api";
import "./MyApplications.css";

function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [withdrawingId, setWithdrawingId] = useState(null);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyApplications();
      setApplications(response.applications || []);
    } catch (err) {
      setError(err.message || "Unable to load your applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleWithdraw = async (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application?"
    );

    if (!confirmed) return;

    try {
      setWithdrawingId(applicationId);
      setError("");
      setSuccess("");

      const response = await withdrawApplication(applicationId);

      setSuccess(response.message || "Application withdrawn successfully!");
      await fetchApplications();
    } catch (err) {
      setError(err.message || "Unable to withdraw application.");
    } finally {
      setWithdrawingId(null);
    }
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "status-accepted";
      case "rejected":
        return "status-rejected";
      case "reviewed":
        return "status-reviewed";
      case "pending":
        return "status-pending";
      default:
        return "status-default";
    }
  };

  if (loading) {
    return (
      <div className="my-applications-loading">
        <div className="applications-spinner"></div>
        <p>Loading your applications...</p>
      </div>
    );
  }

  return (
    <div className="my-applications-page">
      <section className="my-applications-hero">
        <div className="my-applications-hero-content">
          <span className="section-label">YOUR CAREER JOURNEY</span>
          <h1>My Applications</h1>
          <p>
            Keep track of your internship applications, monitor their
            progress, and stay updated on your career opportunities.
          </p>

          <div className="application-summary">
            <div>
              <strong>{applications.length}</strong>
              <span>Total Applications</span>
            </div>
            <div>
              <strong>
                {applications.filter(
                  (app) => app.status?.toLowerCase() === "pending"
                ).length}
              </strong>
              <span>Pending</span>
            </div>
            <div>
              <strong>
                {applications.filter(
                  (app) => app.status?.toLowerCase() === "accepted"
                ).length}
              </strong>
              <span>Accepted</span>
            </div>
          </div>
        </div>

        <div className="my-applications-hero-image">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900&auto=format&fit=crop"
            alt="Professionals working together"
          />
        </div>
      </section>

      <section className="my-applications-content">
        <div className="applications-section-heading">
          <div>
            <span>YOUR RECORDS</span>
            <h2>Application History</h2>
          </div>
          <p>{applications.length} applications submitted</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {!error && applications.length === 0 && (
          <div className="no-applications">
            <div className="no-applications-icon">📋</div>
            <h3>No applications yet</h3>
            <p>
              You haven't applied for any internships. Explore available
              opportunities and submit your first application.
            </p>
          </div>
        )}

        {!error && applications.length > 0 && (
          <div className="applications-grid">
            {applications.map((application) => (
              <article
                className="application-card"
                key={application.application_id}
              >
                <div className="application-card-header">
                  <div className="application-title-group">
                    <span className="application-card-label">
                      INTERNSHIP APPLICATION
                    </span>
                    <h3>{application.title}</h3>
                    <p>{application.company}</p>
                  </div>

                  <span
                    className={`application-status ${getStatusClass(
                      application.status
                    )}`}
                  >
                    {application.status}
                  </span>
                </div>

                <div className="application-details">
                  <div>
                    <span>APPLICATION ID</span>
                    <strong>#{application.application_id}</strong>
                  </div>

                  <div>
                    <span>APPLIED ON</span>
                    <strong>
                      {application.applied_at
                        ? new Date(
                            application.applied_at
                          ).toLocaleDateString()
                        : "Not available"}
                    </strong>
                  </div>
                </div>

                <div className="application-cover-letter">
                  <strong>Your Cover Letter</strong>
                  <p>
                    {application.cover_letter ||
                      "No cover letter provided."}
                  </p>
                </div>

                {application.status === "Pending" && (
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() =>
                      handleWithdraw(application.application_id)
                    }
                    disabled={withdrawingId !== null}
                  >
                    {withdrawingId === application.application_id
                      ? "Withdrawing..."
                      : "Withdraw Application"}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default MyApplications;
