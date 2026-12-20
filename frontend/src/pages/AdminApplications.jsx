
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
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");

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

  // Calculate application statistics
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

  // Search and filter applications
  const filteredApplications = applications.filter((application) => {
    const search = searchTerm.toLowerCase();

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
    return <h2>Checking admin access...</h2>;
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: "1100px" }}>

        <h1>Application Management</h1>

        <p className="auth-subtitle">
          View, search, filter, and manage student internship applications.
        </p>

        <button
          type="button"
          onClick={() => navigate("/admin")}
        >
          Back to Admin Dashboard
        </button>

        <hr />

        {/* Application Statistics */}
        <h2>Application Overview</h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "15px",
            margin: "20px 0",
          }}
        >
          {[
            { label: "Total", count: totalApplications },
            { label: "Pending", count: pendingCount },
            { label: "Reviewed", count: reviewedCount },
            { label: "Accepted", count: acceptedCount },
            { label: "Rejected", count: rejectedCount },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                padding: "18px",
                border: "1px solid #ddd",
                borderRadius: "10px",
                textAlign: "center",
                background: "#f8f9fa",
              }}
            >
              <h3 style={{ margin: "0 0 8px" }}>
                {item.count}
              </h3>

              <p style={{ margin: 0 }}>
                {item.label}
              </p>
            </div>
          ))}
        </div>

        <hr />

        {/* Search */}
        <h2>Find Applications</h2>

        <input
          type="text"
          placeholder="Search student, email, internship, or company..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
            border: "1px solid #ccc",
            borderRadius: "6px",
            boxSizing: "border-box",
          }}
        />

        {/* Status Filter */}
        <label>
          <strong>Filter by Status</strong>
        </label>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          style={{
            display: "block",
            width: "100%",
            padding: "12px",
            marginTop: "8px",
            marginBottom: "20px",
            borderRadius: "6px",
            border: "1px solid #ccc",
          }}
        >
          <option value="All">All Applications</option>

          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <h2>
          Applications ({filteredApplications.length})
        </h2>

        {filteredApplications.length === 0 ? (
          <p>No matching applications found.</p>
        ) : (
          filteredApplications.map((application) => (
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

              <p
                style={{
                  lineHeight: "1.6",
                  overflowWrap: "anywhere",
                }}
              >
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
