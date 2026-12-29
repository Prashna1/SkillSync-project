import StudentSidebar from "../components/StudentSidebar";

import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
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
  const [search, setSearch] = useState("");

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

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();

    if (query) {
      navigate(`/internships?search=${encodeURIComponent(query)}`);
    } else {
      navigate("/internships");
    }
  };

  const joinedDate = student?.created_at
    ? new Date(student.created_at).toLocaleDateString()
    : "Not available";

  const profilePictureUrl = student?.profile_picture
    ? `http://localhost:5000${student.profile_picture}`
    : null;

  const profileFields = student
    ? [student.name, student.email, student.profile_picture]
    : [];

  const profileCompletion = student
    ? Math.round(
        (profileFields.filter(Boolean).length / profileFields.length) * 100
      )
    : 0;

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-loader"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="dashboard-error">
        <h2>Unable to load dashboard</h2>
        <p>{error || "Please log in again to continue."}</p>
        <button onClick={() => navigate("/login")}>
          Go to Login
        </button>
      </div>
    );
  }

  const menuItems = [
    { label: "Dashboard", path: "/dashboard", icon: "dashboard" },
    { label: "Profile", path: "/profile", icon: "profile" },
    { label: "Assessments", path: "/skill-assessment", icon: "assessment" },
    { label: "Recommendations", path: "/internships", icon: "recommendations" },
    { label: "Saved Internships", path: "/my-saved-internships", icon: "saved" }
  ];

  const icons = {
    dashboard: (
      <svg viewBox="0 0 24 24">
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="5" rx="2" />
        <rect x="13" y="10" width="8" height="11" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
      </svg>
    ),
    profile: (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c.5-4 3.5-6 8-6s7.5 2 8 6" />
      </svg>
    ),
    assessment: (
      <svg viewBox="0 0 24 24">
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M9 8h6M9 12h6M9 16h3" />
      </svg>
    ),
    recommendations: (
      <svg viewBox="0 0 24 24">
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
      </svg>
    ),
    saved: (
      <svg viewBox="0 0 24 24">
        <path d="M6 4h12v17l-6-4-6 4V4Z" />
      </svg>
    ),
    settings: (
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.1.9-1.5 2.6-1.4-.5a8 8 0 0 1-1.6.9l-.2 1.5h-3l-.2-1.5a8 8 0 0 1-1.6-.9l-1.4.5-1.5-2.6 1.1-.9a7 7 0 0 1 0-1.9l-1.1-.9 1.5-2.6 1.4.5a8 8 0 0 1 1.6-.9l.2-1.5h3l.2 1.5a8 8 0 0 1 1.6.9l1.4-.5 1.5 2.6-1.1.9a7 7 0 0 1 0 1.9Z" />
      </svg>
    ),
    logout: (
      <svg viewBox="0 0 24 24">
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
      </svg>
    ),
    search: (
      <svg viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="7" />
        <path d="m16 16 5 5" />
      </svg>
    ),
    briefcase: (
      <svg viewBox="0 0 24 24">
        <rect x="3" y="7" width="18" height="14" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" />
      </svg>
    ),
    chart: (
      <svg viewBox="0 0 24 24">
        <path d="M4 19V5M4 19h17" />
        <rect x="7" y="11" width="3" height="6" rx="1" />
        <rect x="13" y="7" width="3" height="10" rx="1" />
        <rect x="19" y="3" width="3" height="14" rx="1" />
      </svg>
    ),
    arrow: (
      <svg viewBox="0 0 24 24">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    )
  };

  return (
    <div className="ss-dashboard-layout">
      {/* LEFT SIDEBAR */}
      <StudentSidebar />

      {/* MAIN DASHBOARD */}
      <div className="ss-dashboard-main">
        {/* TOP BAR - SEARCH ONLY */}
        <header className="ss-dashboard-topbar">
          <form className="ss-search-box" onSubmit={handleSearch}>
            {icons.search}
            <input
              type="search"
              placeholder="Search internships..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search internships"
            />
            <button type="submit">Search</button>
          </form>
        </header>

        {/* PAGE CONTENT */}
        <div className="ss-dashboard-content">
          <section className="ss-welcome-section">
            <div>
              <span className="ss-welcome-label">STUDENT DASHBOARD</span>
              <h1>Welcome back, {student.name}!</h1>
              <p>
                Keep building your skills and explore new opportunities.
              </p>
            </div>

            <button
              className="ss-welcome-button"
              onClick={() => navigate("/internships")}
            >
              Explore Internships
              {icons.arrow}
            </button>
          </section>

          {/* OVERVIEW CARDS */}
          <section className="ss-overview-grid">
            <article className="ss-overview-card">
              <div className="ss-card-top">
                <div className="ss-overview-icon profile-icon">
                  {icons.profile}
                </div>
                <span className="ss-card-number">{profileCompletion}%</span>
              </div>
              <h3>Your Profile</h3>
              <p>
                Complete your profile to help employers learn more about you.
              </p>
              <div className="ss-progress-track">
                <div
                  className="ss-progress-fill profile-progress"
                  style={{ width: `${profileCompletion}%` }}
                />
              </div>
              <button
                className="ss-card-link"
                onClick={() => navigate("/profile")}
              >
                Complete Profile {icons.arrow}
              </button>
            </article>

            <article className="ss-overview-card">
              <div className="ss-card-top">
                <div className="ss-overview-icon assessment-icon">
                  {icons.assessment}
                </div>
                <span className="ss-card-symbol">01</span>
              </div>
              <h3>Skill Assessments</h3>
              <p>
                Test your technical knowledge and discover areas to improve.
              </p>
              <div className="ss-card-spacer" />
              <button
                className="ss-card-link"
                onClick={() => navigate("/skill-assessment")}
              >
                Start Assessment {icons.arrow}
              </button>
            </article>

            <article className="ss-overview-card">
              <div className="ss-card-top">
                <div className="ss-overview-icon internship-icon">
                  {icons.briefcase}
                </div>
                <span className="ss-card-symbol">02</span>
              </div>
              <h3>Recommended Internships</h3>
              <p>
                Discover opportunities and find internships that suit your goals.
              </p>
              <div className="ss-card-spacer" />
              <button
                className="ss-card-link"
                onClick={() => navigate("/internships")}
              >
                Explore Opportunities {icons.arrow}
              </button>
            </article>
          </section>

          {/* SKILL OVERVIEW */}
          <section className="ss-skill-section">
            <div className="ss-section-heading">
              <div>
                <span className="ss-section-eyebrow">YOUR DEVELOPMENT</span>
                <h2>Your Skill Overview</h2>
                <p>
                  Keep track of the skills you add to your student profile.
                </p>
              </div>
              <button
                className="ss-view-details"
                onClick={() => navigate("/profile")}
              >
                View Profile {icons.arrow}
              </button>
            </div>

            <div className="ss-skill-empty">
              <div className="ss-skill-empty-icon">{icons.chart}</div>
              <div>
                <h3>Build your skill profile</h3>
                <p>
                  Add your technical skills to your profile to showcase
                  your abilities and improve your internship opportunities.
                </p>
              </div>
              <button onClick={() => navigate("/profile")}>
                Update Skills
              </button>
            </div>
          </section>

          {/* STUDENT INFORMATION - BOTTOM PROFILE REMAINS */}
          <section className="ss-student-information">
            <div className="ss-section-heading">
              <div>
                <span className="ss-section-eyebrow">ACCOUNT DETAILS</span>
                <h2>Student Information</h2>
                <p>Your personal account information.</p>
              </div>
            </div>

            <div className="ss-student-card">
              <div className="ss-student-avatar">
                {profilePictureUrl ? (
                  <img src={profilePictureUrl} alt="Student profile" />
                ) : (
                  <span>{student.name?.charAt(0).toUpperCase()}</span>
                )}
              </div>

              <div className="ss-student-details">
                <h3>{student.name}</h3>
                <span className="ss-student-role">
                  {student.role || "Student"}
                </span>

                <div className="ss-student-meta">
                  <span>Student ID: {student.student_id}</span>
                  <span>Joined: {joinedDate}</span>
                </div>

                <div className="ss-student-info-grid">
                  <div>
                    <span>Email Address</span>
                    <strong>{student.email}</strong>
                  </div>
                  <div>
                    <span>Student Role</span>
                    <strong>{student.role || "Student"}</strong>
                  </div>
                  <div>
                    <span>Account Created</span>
                    <strong>{joinedDate}</strong>
                  </div>
                </div>

                <div className="ss-student-actions">
                  <button
                    className="ss-profile-button"
                    onClick={() => navigate("/profile")}
                  >
                    View Profile
                  </button>
                  <button
                    className="ss-logout-button"
                    onClick={handleLogout}
                  >
                    Log Out
                  </button>
                </div>
              </div>
            </div>
          </section>

          <footer className="ss-dashboard-footer">
            <span>© {new Date().getFullYear()} SkillSync</span>
            <span>Build your skills. Find your opportunities.</span>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
