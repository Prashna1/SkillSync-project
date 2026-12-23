
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAllApplications,
  updateApplicationStatus,
  getStudentProfile,
} from "../services/api";

import "./AdminApplications.css";

function AdminApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const statuses = ["Pending", "Reviewed", "Accepted", "Rejected"];

  useEffect(() => {
    const checkAdminAccess = async () => {
      try {
        const response = await getStudentProfile();

        if (response.student?.role !== "Admin") {
          navigate("/dashboard");
          return;
        }

        await fetchApplications();
      } catch {
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    checkAdminAccess();
  }, [navigate]);

  const fetchApplications = async () => {
    try {
      const response = await getAllApplications();
      setApplications(response.applications || []);
    } catch (err) {
      setError(err.message || "Unable to load applications.");
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      setUpdatingId(applicationId);
      setError("");
      setSuccess("");

      const response = await updateApplicationStatus(
        applicationId,
        newStatus
      );

      setSuccess(
        response.message || "Application status updated successfully!"
      );

      await fetchApplications();
    } catch (err) {
      setError(err.message || "Unable to update application status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const totalApplications = applications.length;

  const pendingCount = applications.filter(
    (application) => application.status === "Pending"
  ).length;

  const reviewedCount = applications.filter(
    (application) => application.status === "Reviewed"
  ).length;

  const acceptedCount = applications.filter(
    (application) => application.status === "Accepted"
  ).length;

  const rejectedCount = applications.filter(
    (application) => application.status === "Rejected"
  ).length;

  const statistics = [
    { label: "Total Applications", count: totalApplications, icon: "📄" },
    { label: "Pending", count: pendingCount, icon: "⏳" },
    { label: "Reviewed", count: reviewedCount, icon: "👀" },
    { label: "Accepted", count: acceptedCount, icon: "✓" },
    { label: "Rejected", count: rejectedCount, icon: "✕" },
  ];

  const filteredApplications = applications.filter((application) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch =
      (application.student_name || "").toLowerCase().includes(search) ||
      (application.student_email || "").toLowerCase().includes(search) ||
      (application.title || "").toLowerCase().includes(search) ||
      (application.company || "").toLowerCase().includes(search);

    const matchesStatus =
      selectedStatus === "All" ||
      application.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="admin-applications-loading">
        <div className="admin-applications-spinner"></div>
        <p>Checking admin access...</p>
      </div>
    );
  }

  return (
    <div className="admin-applications-page">
      <section className="admin-applications-hero">
        <div className="admin-applications-hero-content">
          <span className="admin-applications-label">
            ADMINISTRATION PANEL
          </span>

          <h1>Application Management</h1>

          <p>
            Review student applications, track progress, and make
            decisions that help students move forward in their careers.
          </p>

          <div className="admin-applications-hero-stats">
            <div>
              <strong>{totalApplications}</strong>
              <span>Total Applications</span>
            </div>

            <div>
              <strong>{pendingCount}</strong>
              <span>Awaiting Review</span>
            </div>
          </div>
        </div>

        <div className="admin-applications-hero-image">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900&auto=format&fit=crop"
            alt="Team reviewing work together"
          />
        </div>
      </section>

      <main className="admin-applications-content">
        <button
          type="button"
          className="admin-applications-back"
          onClick={() => navigate("/admin")}
        >
          ← Back to Admin Dashboard
        </button>

        {error && (
          <div className="admin-applications-alert error">
            {error}
          </div>
        )}

        {success && (
          <div className="admin-applications-alert success">
            {success}
          </div>
        )}

        <section className="admin-application-overview">
          <div className="admin-application-heading">
            <span>APPLICATION ANALYTICS</span>
            <h2>Application Overview</h2>
            <p>Track the current status of all student applications.</p>
          </div>

          <div className="admin-application-stats-grid">
            {statistics.map((item) => (
              <article
                className="admin-application-stat-card"
                key={item.label}
              >
                <div className="admin-application-stat-icon">
                  {item.icon}
                </div>

                <div>
                  <strong>{item.count}</strong>
                  <p>{item.label}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="admin-application-search-section">
          <div className="admin-application-heading">
            <span>APPLICATION DIRECTORY</span>
            <h2>Find Applications</h2>
            <p>Search by student, email, internship, or company.</p>
          </div>

          <div className="admin-application-filters">
            <div className="admin-application-search">
              <label htmlFor="application-search">
                Search Applications
              </label>

              <input
                id="application-search"
                type="text"
                placeholder="Enter a name, email, internship..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="admin-application-status-filter">
              <label htmlFor="application-filter">
                Filter by Status
              </label>

              <select
                id="application-filter"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="All">All Applications</option>

                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="admin-application-results">
          <div className="admin-application-results-heading">
            <div>
              <span>REVIEW AND MANAGE</span>
              <h2>Student Applications</h2>
            </div>

            <span className="admin-application-results-count">
              {filteredApplications.length} Applications
            </span>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="admin-application-empty">
              <div>📂</div>
              <h3>No matching applications</h3>
              <p>
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="admin-application-list">
              {filteredApplications.map((application) => (
                <article
                  className="admin-application-card"
                  key={application.application_id}
                >
                  <div className="admin-application-card-header">
                    <div>
                      <span className="admin-application-id">
                        APPLICATION #{application.application_id}
                      </span>

                      <h3>{application.title}</h3>

                      <p className="admin-application-company">
                        {application.company}
                      </p>
                    </div>

                    <span
                      className={`admin-application-status status-${(
                        application.status || "Pending"
                      ).toLowerCase()}`}
                    >
                      {application.status}
                    </span>
                  </div>

                  <div className="admin-application-student">
                    <div className="admin-application-avatar">
                      {(application.student_name || "S")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <span>APPLICANT</span>
                      <h4>{application.student_name}</h4>
                      <p>{application.student_email}</p>
                    </div>
                  </div>

                  <div className="admin-application-date">
                    <strong>Applied On:</strong>{" "}
                    {application.applied_at
                      ? new Date(application.applied_at).toLocaleDateString()
                      : "Not available"}
                  </div>

                  <div className="admin-application-cover">
                    <h4>Cover Letter</h4>

                    <p>
                      {application.cover_letter ||
                        "No cover letter provided."}
                    </p>
                  </div>

                  <div className="admin-application-update">
                    <label
                      htmlFor={`status-${application.application_id}`}
                    >
                      Update Application Status
                    </label>

                    <select
                      id={`status-${application.application_id}`}
                      value={application.status}
                      disabled={
                        updatingId === application.application_id
                      }
                      onChange={(e) =>
                        handleStatusChange(
                          application.application_id,
                          e.target.value
                        )
                      }
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    {updatingId === application.application_id && (
                      <span className="admin-application-updating">
                        Updating status...
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminApplications;
