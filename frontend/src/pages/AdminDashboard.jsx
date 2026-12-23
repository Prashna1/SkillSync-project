
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  clearToken,
  getStudentProfile
} from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdmin = async () => {
      try {
        const response = await getStudentProfile();

        if (response.success && response.student) {
          if (response.student.role !== "Admin") {
            navigate("/dashboard");
            return;
          }

          setAdmin(response.student);
        } else {
          navigate("/login");
        }
      } catch (error) {
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchAdmin();
  }, [navigate]);

  const handleLogout = () => {
    clearToken();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <h2>Loading Admin Dashboard...</h2>
      </div>
    );
  }

  if (!admin) return null;

  const joinedDate = admin.created_at
    ? new Date(admin.created_at).toLocaleDateString()
    : "Not available";

  return (
    <div className="admin-dashboard">

      {/* Welcome Banner */}
      <section className="admin-hero">
        <div className="admin-hero-content">
          <span className="admin-tag">ADMIN CONTROL PANEL</span>

          <h1>Welcome back, {admin.name}!</h1>

          <p>
            Manage internships, review student applications,
            and keep your SkillSync platform running smoothly.
          </p>

          <button
            className="admin-hero-btn"
            onClick={() => navigate("/admin/internships")}
          >
            Manage Platform
          </button>
        </div>

        <div className="admin-hero-image">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900&auto=format&fit=crop"
            alt="Professional team working together"
          />
        </div>
      </section>

      {/* Admin Information */}
      <section className="admin-section">
        <div className="admin-section-heading">
          <h2>Administrator Information</h2>
          <p>Your account and administrator details.</p>
        </div>

        <div className="admin-profile-card">
          <div className="admin-avatar">
            {admin.name?.charAt(0).toUpperCase()}
          </div>

          <div className="admin-profile-details">
            <h3>{admin.name}</h3>

            <span className="admin-role">
              {admin.role}
            </span>

            <div className="admin-info-grid">
              <div>
                <span>Email Address</span>
                <strong>{admin.email}</strong>
              </div>

              <div>
                <span>Administrator ID</span>
                <strong>{admin.student_id}</strong>
              </div>

              <div>
                <span>Account Created</span>
                <strong>{joinedDate}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Management Section */}
      <section className="admin-section">
        <div className="admin-section-heading">
          <h2>Platform Management</h2>
          <p>Choose an area to manage your SkillSync platform.</p>
        </div>

        <div className="admin-management-grid">

          <div className="admin-management-card">
            <div className="admin-card-icon internship-icon">
              💼
            </div>

            <h3>Internship Management</h3>

            <p>
              Create new internship opportunities, update existing
              listings, and manage available internships.
            </p>

            <button
              onClick={() => navigate("/admin/internships")}
            >
              Manage Internships →
            </button>
          </div>

          <div className="admin-management-card">
            <div className="admin-card-icon application-icon">
              📋
            </div>

            <h3>Application Management</h3>

            <p>
              Review student applications, check submitted
              information, and update application statuses.
            </p>

            <button
              onClick={() => navigate("/admin/applications")}
            >
              Manage Applications →
            </button>
          </div>

        </div>
      </section>

      {/* Logout */}
      <div className="admin-dashboard-footer">
        <button onClick={handleLogout}>
          Log Out
        </button>
      </div>

    </div>
  );
}

export default AdminDashboard;
