import { useEffect, useState } from "react";
import {
    Link,
    NavLink,
    useLocation,
    useNavigate
} from "react-router-dom";
import { clearToken } from "../services/api";
import "./StudentSidebar.css";

const iconPaths = {
    dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    profile: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2",
    assessment: "M8 4H5v17h14V4h-3 M8 2h8v5H8z M8 12h8 M8 16h8",
    recommendation: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
    saved: "M6 3h12v18l-6-4-6 4z",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2",
    logout: "M10 3H4v18h6 M9 12h12 M17 8l4 4-4 4",
    chevron: "M6 9l6 6 6-6",
    results: "M4 19h16 M7 15V9 M12 15V5 M17 15V2"
};

function Icon({ name, size = 19 }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={iconPaths[name]} />
        </svg>
    );
}

export default function StudentSidebar({ onSettings }) {
    const navigate = useNavigate();
    const location = useLocation();

    const isAssessmentPage =
        location.pathname.startsWith("/skill-assessment");

    const isResultsPage =
        location.pathname.startsWith("/skill-assessment/result") ||
        new URLSearchParams(location.search).get("tab") === "results";

    const [assessmentOpen, setAssessmentOpen] =
        useState(isAssessmentPage);

    useEffect(() => {
        if (isAssessmentPage) {
            setAssessmentOpen(true);
        }
    }, [isAssessmentPage]);

    const handleLogout = () => {
        clearToken();
        navigate("/login", { replace: true });
    };

    const handleSettings = () => {
        if (onSettings) {
            onSettings();
        } else {
            navigate("/profile");
        }
    };

    const linkClass = ({ isActive }) =>
        `student-nav-link ${isActive ? "active" : ""}`;

    return (
        <aside className="student-sidebar">

            <NavLink
                to="/dashboard"
                className="student-sidebar-brand"
            >
                <img
                    src="/skillsync-logo.jpg"
                    alt="SkillSync"
                />
                <span>SkillSync</span>
            </NavLink>

            <nav className="student-sidebar-nav">

                <NavLink
                    to="/dashboard"
                    className={linkClass}
                >
                    <Icon name="dashboard" />
                    <span>Dashboard</span>
                </NavLink>

                <NavLink
                    to="/profile"
                    className={linkClass}
                >
                    <Icon name="profile" />
                    <span>Profile</span>
                </NavLink>

                <button
                    type="button"
                    className={`student-nav-link ${
                        isAssessmentPage ? "active" : ""
                    }`}
                    onClick={() =>
                        setAssessmentOpen(!assessmentOpen)
                    }
                    aria-expanded={assessmentOpen}
                >
                    <Icon name="assessment" />
                    <span>Assessments</span>

                    <span
                        className={`student-sidebar-chevron ${
                            assessmentOpen ? "open" : ""
                        }`}
                    >
                        <Icon name="chevron" size={15} />
                    </span>
                </button>

                {assessmentOpen && (
                    <div className="student-sidebar-submenu">

                        <Link
                            to="/skill-assessment"
                            className={`student-submenu-link ${
                                isAssessmentPage && !isResultsPage
                                    ? "active"
                                    : ""
                            }`}
                        >
                            <Icon name="assessment" size={16} />
                            <span>Take Assessment</span>
                        </Link>

                        <Link
                            to="/skill-assessment?tab=results"
                            className={`student-submenu-link ${
                                isAssessmentPage && isResultsPage
                                    ? "active"
                                    : ""
                            }`}
                        >
                            <Icon name="results" size={16} />
                            <span>Assessment Results</span>
                        </Link>

                    </div>
                )}

                <NavLink
                    to="/recommendations"
                    className={linkClass}
                >
                    <Icon name="recommendation" />
                    <span>Recommendations</span>
                </NavLink>

                <NavLink
                    to="/my-saved-internships"
                    className={linkClass}
                >
                    <Icon name="saved" />
                    <span>Saved Internships</span>
                </NavLink>

                <button
                    type="button"
                    className="student-nav-link"
                    onClick={handleSettings}
                >
                    <Icon name="settings" />
                    <span>Settings</span>
                </button>

            </nav>

            <div className="student-sidebar-bottom">
                <button
                    type="button"
                    className="student-nav-link student-logout"
                    onClick={handleLogout}
                >
                    <Icon name="logout" />
                    <span>Logout</span>
                </button>
            </div>

        </aside>
    );
}