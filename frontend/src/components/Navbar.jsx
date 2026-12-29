
import { useEffect, useState } from "react";
import "./Navbar.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  clearToken,
  getToken,
  getStudentProfile,
} from "../services/api";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [token, setToken] = useState(getToken());
  const [role, setRole] = useState("");

  useEffect(() => {
    const currentToken = getToken();
    setToken(currentToken);

    if (!currentToken) {
      setRole("");
      return;
    }

    const fetchProfile = async () => {
      try {
        const response = await getStudentProfile();

        const profile =
          response?.student ||
          response?.data?.student ||
          response?.data ||
          response;

        setRole(profile?.role || "");
      } catch (error) {
        console.error("Could not load user profile:", error);
      }
    };

    fetchProfile();
  }, [location.pathname]);

  const handleLogout = () => {
    clearToken();
    setToken(null);
    setRole("");
    navigate("/login");
  };

  const featuresLink =
    token && role === "Student" ? "/features" : "/#features";

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" aria-label="SkillSync Home">
          <img
            src="/skillsync-logo.jpg"
            alt="SkillSync logo"
            className="brand-logo"
          />
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/internships">Internships</Link>
          <Link to={featuresLink}>Features</Link>
          <Link to="/#about">About</Link>

          {token && role === "Student" && (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/skill-assessment">Skill Assessment</Link>
              <Link to="/my-applications">My Applications</Link>
              <Link to="/my-saved-internships">
                My Saved Internships
              </Link>
            </>
          )}

          {token && role === "Admin" && (
            <Link to="/admin-dashboard">Admin Dashboard</Link>
          )}
        </nav>

        <div className="nav-actions">
          {!token ? (
            <>
              <Link to="/login" className="login-link">
                Login
              </Link>

              <Link to="/register" className="signup-button">
                Sign Up
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/profile"
                className="profile-link"
                aria-label="Profile"
              >
                <svg
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 21a7 7 0 0 1 14 0" />
                </svg>
              </Link>

              <button
                className="logout-button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
