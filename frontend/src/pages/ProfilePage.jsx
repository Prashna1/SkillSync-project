import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { clearToken, getStudentProfile, getToken } from "../services/api";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }

    async function loadProfile() {
      try {
        const data = await getStudentProfile();
        setStudent(data.student);
      } catch (err) {
        setError(err.message);
        clearToken();
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  if (loading) {
    return (
      <div className="page-container">
        <div className="profile-card">Loading your profile...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="profile-card">
          <div className="alert alert-error">{error}</div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate("/login")}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="profile-card">
        <h1>Student Profile</h1>
        <p className="auth-subtitle">
          Fetched automatically from <code>GET /api/students/profile</code> using your JWT token.
        </p>

        {student && (
          <div className="profile-details">
            <div className="profile-row">
              <strong>Student ID</strong>
              <span>{student.student_id}</span>
            </div>
            <div className="profile-row">
              <strong>Name</strong>
              <span>{student.name}</span>
            </div>
            <div className="profile-row">
              <strong>Email</strong>
              <span>{student.email}</span>
            </div>
            <div className="profile-row">
              <strong>Joined</strong>
              <span>{new Date(student.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
