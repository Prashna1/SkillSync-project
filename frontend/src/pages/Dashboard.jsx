
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getStudentProfile,
  clearToken
} from "../services/api";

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
      <div className="auth-wrapper">
        <h2>Loading your dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card">
          <h2>Dashboard Error</h2>
          <p>{error}</p>
          <button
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
    <div className="auth-wrapper">
      <div className="auth-card">
        <h1>Welcome, {student.name}!</h1>

        <p className="auth-subtitle">
          Welcome to your SkillSync Dashboard.
        </p>

        <div className="form">

          <div className="form-group">
            <label>Full Name</label>
            <p>{student.name}</p>
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <p>{student.email}</p>
          </div>

          <div className="form-group">
            <label>Student Role</label>
            <p>{student.role || "Student"}</p>
          </div>

          <div className="form-group">
            <label>Account Created</label>
            <p>
              {student.created_at
                ? new Date(student.created_at).toLocaleString()
                : "Not available"}
            </p>
          </div>

          <button
            className="btn btn-primary btn-full"
            onClick={handleLogout}
          >
            Log Out
          </button>

        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
