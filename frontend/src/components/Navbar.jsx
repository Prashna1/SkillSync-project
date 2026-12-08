import "./Navbar.css";
import { Link, useNavigate } from "react-router-dom";
import { clearToken, getToken } from "../services/api";

export default function Navbar() {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(getToken());

  function handleLogout() {
    clearToken();
    navigate("/login");
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">

        <Link to="/" className="brand">
          <span className="brand-icon">S</span>
          <span>SkillSync</span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/internships">Internships</Link>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </nav>

        <div className="nav-actions">
          {isLoggedIn ? (
            <>
              <Link to="/profile" className="profile-icon">♟</Link>
              <button onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-link">Login</Link>
              <Link to="/register" className="signup-btn">Sign Up</Link>
              <Link to="/login" className="profile-icon">♟</Link>
            </>
          )}
        </div>

      </div>
    </header>
  );
}
