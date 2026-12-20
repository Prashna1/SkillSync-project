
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

  if (loading) {
    return (
      <div className="my-applications-loading">
        Loading your applications...
      </div>
    );
  }

  return (
    <div className="my-applications-page">
      <section className="my-applications-header">
        <span className="section-label">YOUR CAREER JOURNEY</span>
        <h1>My Applications</h1>
        <p>
          Track your internship applications and check their latest status.
        </p>
      </section>

      <section className="my-applications-content">
        <h2>Application History</h2>

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {success && (
          <div className="alert alert-success">{success}</div>
        )}

        {!error && applications.length === 0 && (
          <div className="no-applications">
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
                  <div>
                    <h3>{application.title}</h3>
                    <p>{application.company}</p>
                  </div>

                  <span
                    className={`application-status status-${application.status
                      ?.toLowerCase()}`}
                  >
                    {application.status}
                  </span>
                </div>

                <div className="application-details">
                  <p>
                    <strong>Application ID:</strong>{" "}
                    {application.application_id}
                  </p>

                  <p>
                    <strong>Applied on:</strong>{" "}
                    {application.applied_at
                      ? new Date(application.applied_at).toLocaleDateString()
                      : "Not available"}
                  </p>
                </div>

                <div className="application-cover-letter">
                  <strong>Cover Letter</strong>
                  <p>
                    {application.cover_letter || "No cover letter provided."}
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
