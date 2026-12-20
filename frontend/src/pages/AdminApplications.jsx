
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAllApplications,
  updateApplicationStatus,
  getStudentProfile,
} from "../services/api";

function AdminApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const statuses = [
    "Pending",
    "Reviewed",
    "Accepted",
    "Rejected",
  ];

  // Check admin permission
  useEffect(() => {
    const checkAdminAccess = async () => {
      try {
        const response = await getStudentProfile();

        if (response.student?.role !== "Admin") {
          navigate("/dashboard");
          return;
        }

        await fetchApplications();
      } catch (error) {
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    checkAdminAccess();
  }, [navigate]);

  // Fetch all applications
  const fetchApplications = async () => {
    try {
      const response = await getAllApplications();
      setApplications(response.applications || []);
    } catch (error) {
      alert(error.message || "Unable to load applications.");
    }
  };

  // Update application status
  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      setUpdatingId(applicationId);

      await updateApplicationStatus(applicationId, newStatus);

      alert("Application status updated successfully!");

      await fetchApplications();
    } catch (error) {
      alert(error.message || "Unable to update application status.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <h2>Checking admin access...</h2>;
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: "1000px" }}>

        <h1>Application Management</h1>

        <p className="auth-subtitle">
          View student applications and manage their application status.
        </p>

        <button
          type="button"
          onClick={() => navigate("/admin")}
        >
          Back to Admin Dashboard
        </button>

        <hr />

        <h2>
          All Applications ({applications.length})
        </h2>

        {applications.length === 0 ? (
          <p>No student applications available yet.</p>
        ) : (
          applications.map((application) => (
            <div
              key={application.application_id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "10px",
                padding: "20px",
                marginBottom: "20px",
              }}
            >

              <h3>{application.title}</h3>

              <p>
                <strong>Company:</strong>{" "}
                {application.company}
              </p>

              <hr />

              <h4>Student Information</h4>

              <p>
                <strong>Student Name:</strong>{" "}
                {application.student_name}
              </p>

              <p>
                <strong>Student Email:</strong>{" "}
                {application.student_email}
              </p>

              <hr />

              <p>
                <strong>Application ID:</strong>{" "}
                {application.application_id}
              </p>

              <p>
                <strong>Applied On:</strong>{" "}
                {application.applied_at
                  ? new Date(application.applied_at).toLocaleDateString()
                  : "Not available"}
              </p>

              <h4>Cover Letter</h4>

              <p style={{ lineHeight: "1.6", overflowWrap: "anywhere" }}>
                {application.cover_letter || "No cover letter provided."}
              </p>

              <hr />

              <p>
                <strong>Current Status:</strong>{" "}
                {application.status}
              </p>

              <label>
                <strong>Update Application Status</strong>
              </label>

              <select
                value={application.status}
                disabled={updatingId === application.application_id}
                onChange={(e) =>
                  handleStatusChange(
                    application.application_id,
                    e.target.value
                  )
                }
                style={{
                  display: "block",
                  width: "100%",
                  padding: "12px",
                  marginTop: "10px",
                  marginBottom: "10px",
                  borderRadius: "6px",
                  border: "1px solid #ccc",
                }}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              {updatingId === application.application_id && (
                <p>Updating application status...</p>
              )}

            </div>
          ))
        )}

      </div>
    </div>
  );
}

export default AdminApplications;
