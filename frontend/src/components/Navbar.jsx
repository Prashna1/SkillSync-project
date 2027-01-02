import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  clearToken,
  getToken,
  getStudentProfile,
} from "../services/api";

import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [token, setToken] = useState(getToken());
  const [role, setRole] = useState("");
  const [accountOpen, setAccountOpen] =
    useState(false);
  const [mobileOpen, setMobileOpen] =
    useState(false);

  useEffect(() => {
    let active = true;

    const currentToken = getToken();

    setToken(currentToken);
    setRole("");
    setAccountOpen(false);
    setMobileOpen(false);

    if (!currentToken) {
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

        if (active) {
          setRole(profile?.role || "");
        }
      } catch (error) {
        if (active) {
          setRole("");
        }

        console.error(
          "Could not load user profile:",
          error
        );
      }
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [location.pathname]);

  const handleLogout = () => {
    clearToken();
    setToken(null);
    setRole("");
    setAccountOpen(false);
    setMobileOpen(false);
    navigate("/login", { replace: true });
  };

  const studentLinks = [
    { to: "/dashboard", label: "Dashboard" },
    {
      to: "/skill-assessment",
      label: "Skill Assessment",
    },
    {
      to: "/recommendations",
      label: "Recommendations",
    },
    {
      to: "/my-applications",
      label: "My Applications",
    },
    {
      to: "/my-saved-internships",
      label: "Saved Internships",
    },
    { to: "/profile", label: "My Profile" },
  ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to="/"
          className="brand"
          aria-label="SkillSync Home"
        >
          <img
            src="/skillsync-logo.jpg"
            alt="SkillSync logo"
            className="brand-logo"
          />
        </Link>

        <nav
          className={`nav-links ${
            mobileOpen ? "nav-mobile-open" : ""
          }`}
          aria-label="Main navigation"
        >
          <NavLink to="/" end>
            Home
          </NavLink>

          <NavLink to="/internships">
            Internships
          </NavLink>

          <NavLink to="/features">
            Features
          </NavLink>

          <NavLink to="/about">
            About
          </NavLink>

          {token && role === "Admin" && (
            <NavLink to="/admin">
              Admin Dashboard
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {!token ? (
            <>
              <Link
                to="/login"
                className="login-link"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="signup-button"
              >
                Sign Up
              </Link>
            </>
          ) : (
            <>
              {role === "Student" && (
                <div
                  className="nav-account"
                  onBlur={(event) => {
                    if (
                      !event.currentTarget.contains(
                        event.relatedTarget
                      )
                    ) {
                      setAccountOpen(false);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setAccountOpen(false);
                    }
                  }}
                >
                  <button
                    type="button"
                    className="nav-account-button"
                    aria-expanded={accountOpen}
                    aria-controls="student-account-links"
                    onClick={() =>
                      setAccountOpen(
                        (previous) => !previous
                      )
                    }
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 21a7 7 0 0 1 14 0" />
                    </svg>

                    <span>My Account</span>

                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  {accountOpen && (
                    <div
                      className="nav-account-menu"
                      id="student-account-links"
                    >
                      {studentLinks.map((link) => (
                        <NavLink
                          key={link.to}
                          to={link.to}
                          onClick={() =>
                            setAccountOpen(false)
                          }
                        >
                          {link.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <button
                className="logout-button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}

          <button
            type="button"
            className="nav-mobile-toggle"
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
            onClick={() =>
              setMobileOpen(
                (previous) => !previous
              )
            }
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {mobileOpen ? (
                <path d="m6 6 12 12M18 6 6 18" />
              ) : (
                <path d="M3 6h18M3 12h18M3 18h18" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}