
import { useEffect, useState } from "react";
import "./Navbar.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  clearToken,
  getToken,
  getStudentProfile
} from "../services/api";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const isLoggedIn = Boolean(getToken());
  const [role, setRole] = useState("");

  useEffect(() => {
    if (!isLoggedIn) {
      setRole("");
      return;
    }

    const fetchUser = async () => {
      try {
        const response = await getStudentProfile();
        setRole(response.student?.role || "");
      } catch (error) {
        setRole("");
      }
    };

    fetchUser();
  }, [location.pathname, isLoggedIn]);

  function handleLogout() {
    clearToken();
    setRole("");
    navigate("/login");
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">

        {/* BRAND */}
        <Link to="/" className="brand">
          <span className="brand-icon">S</span>
          <span>SkillSync</span>
        </Link>

        {/* NAVIGATION LINKS */}
        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/internships">Internships</Link>
          <a href="#features">Features</a>
          <a href="#about">About</a>

          {isLoggedIn && role === "Student" && (
            <>
              <Link to="/dashboard">Student Dashboard</Link>

              <Link to="/skill-assessment">
                Skill Assessment
              </Link>

              <Link to="/my-applications">
                My Applications
              </Link>

              <Link to="/my-saved-internships">
                Saved Internships
              </Link>
            </>
          )}

          {isLoggedIn && role === "Admin" && (
            <Link to="/admin">Admin Dashboard</Link>
          )}
        </nav>

        {/* NAVIGATION ACTIONS */}
        <div className="nav-actions">
          {isLoggedIn ? (
            <>
              <Link to="/profile" className="profile-icon">
                ♟
              </Link>

              <button onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-link">
                Login
              </Link>

              <Link to="/register" className="signup-btn">
                Sign Up
              </Link>

              <Link to="/login" className="profile-icon">
                ♟
              </Link>
            </>
          )}
        </div>

      </div>
    </header>
  );
}
