
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getStudentProfile,
  clearToken
} from "../services/api";
import "./Dashboard.css";

function DashboardPage() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getStudentProfile();

        if (response.success && response.student) {
          setStudent(response.student);
        } else {
          setError("Unable to load student details.");
        }
      } catch (err) {
        setError(err.message || "Unable to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = () => {
    clearToken();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <h2>Loading your dashboard...</h2>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="dashboard-error">
        <h2>Dashboard Error</h2>
        <p>{error || "Unable to load student details."}</p>
        <button onClick={() => navigate("/login")}>
          Go to Login
        </button>
      </div>
    );
  }

  const profilePictureUrl = student.profile_picture
    ? `http://localhost:5000${student.profile_picture}`
    : null;

  const joinedDate = student.created_at
    ? new Date(student.created_at).toLocaleDateString()
    : "Not available";

  return (
    <div className="student-dashboard">

      {/* Welcome Banner */}
      <section className="dashboard-hero">
        <div className="dashboard-hero-content">
          <span className="dashboard-tag">
            STUDENT DASHBOARD
          </span>

          <h1>Welcome back, {student.name}!</h1>

          <p>
            Your journey towards new skills and exciting
            career opportunities starts here.
          </p>

          <button
            className="dashboard-primary-btn"
            onClick={() => navigate("/internships")}
          >
            Explore Internships
          </button>
        </div>

        <div className="dashboard-hero-image">
          <img
            src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop"
            alt="Students learning together"
          />
        </div>
      </section>

      {/* Skill Assessment Card */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <h2>Improve Your Skills</h2>
          <p>Discover your technical strengths and areas to improve.</p>
        </div>

        <div className="dashboard-assessment-card">
          <div className="dashboard-assessment-content">
            <span className="dashboard-assessment-tag">
              SKILL DEVELOPMENT
            </span>

            <h2>Test Your Technical Skills</h2>

            <p>
              Take our 25-minute Skill Assessment covering HTML,
              CSS, JavaScript, React, Node.js, Express and problem
              solving. Get your score, category breakdown and
              explanations after completing the assessment.
            </p>

            <div className="dashboard-assessment-details">
              <span>20 Questions</span>
              <span>25 Minutes</span>
              <span>Instant Results</span>
            </div>

            <button
              className="dashboard-primary-btn"
              onClick={() => navigate("/skill-assessment")}
            >
              Start Skill Assessment
            </button>
          </div>

          <div className="dashboard-assessment-icon">
            <span>💻</span>
          </div>
        </div>
      </section>

      {/* Student Information */}
      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <h2>Student Information</h2>
          <p>Your personal account details.</p>
        </div>

        <div className="dashboard-profile-card">
          <div className="dashboard-profile-top">
            <div className="dashboard-profile-picture">
              {profilePictureUrl ? (
                <img
                  src={profilePictureUrl}
                  alt="Student profile"
                />
              ) : (
                <div className="dashboard-profile-placeholder">
                  {student.name?.charAt(0).toUpperCase()}
                </div>
              )}

              {!profilePictureUrl && (
                <span>No Picture</span>
              )}
            </div>

            <div className="dashboard-profile-main">
              <h3>{student.name}</h3>

              <span className="dashboard-role">
                {student.role || "Student"}
              </span>

              <div className="dashboard-profile-meta">
                <span>Student ID: {student.student_id}</span>
                <span>Joined: {joinedDate}</span>
              </div>

              <div className="dashboard-info-grid">
                <div className="dashboard-info-item">
                  <span>Email Address</span>
                  <strong>{student.email}</strong>
                </div>

                <div className="dashboard-info-item">
                  <span>Student Role</span>
                  <strong>{student.role || "Student"}</strong>
                </div>

                <div className="dashboard-info-item">
                  <span>Account Created</span>
                  <strong>{joinedDate}</strong>
                </div>
              </div>

              <div className="dashboard-actions">
                <button
                  className="dashboard-secondary-btn"
                  onClick={() => navigate("/profile")}
                >
                  View Profile
                </button>

                <button
                  className="dashboard-logout-btn"
                  onClick={handleLogout}
                >
                  Log Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

export default DashboardPage;
