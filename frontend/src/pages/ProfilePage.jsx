import StudentSidebar from "../components/StudentSidebar";
import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  clearToken,
  getStudentProfile,
  getToken,
  updateStudentProfile,
} from "../services/api";
import "./ProfilePage.css";

const iconPaths = {
  dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  profile: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2",
  assessment: "M8 4H5v17h14V4h-3 M8 2h8v5H8z M8 12h8 M8 16h8",
  recommendation: "M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z",
  saved: "M6 3h12v18l-6-4-6 4z",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2",
  logout: "M10 3H4v18h6 M9 12h12 M17 8l4 4-4 4",
  search: "M15 10a5 5 0 1 1-10 0 5 5 0 0 1 10 0 M14 14l6 6",
  edit: "M4 16l12-12 4 4L8 20H4z M13 7l4 4",
  plus: "M12 5v14 M5 12h14",
  chevron: "M6 9l6 6 6-6",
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

const menuItems = [
  { label: "Dashboard", path: "/dashboard", icon: "dashboard" },
  { label: "Profile", path: "/profile", icon: "profile" },
  { label: "Assessments", path: "/skill-assessment", icon: "assessment" },
  { label: "Recommendations", path: "/internships", icon: "recommendation" },
  { label: "Saved Internships", path: "/my-saved-internships", icon: "saved" },
];

function getImageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `http://localhost:5000${path}`;
}

function ProfilePage() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState("");
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("Skills");
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }

    async function loadProfile() {
      try {
        const response = await getStudentProfile();

        setStudent(response.student);
        setName(response.student.name);
        setEmail(response.student.email);
        setPreview(
          getImageUrl(response.student.profile_picture)
        );
      } catch (err) {
        setError(err.message || "Unable to load profile.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleLogout = () => {
    clearToken();
    navigate("/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();

    navigate(
      search.trim()
        ? `/internships?search=${encodeURIComponent(search.trim())}`
        : "/internships"
    );
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      setError("Please select a JPG or PNG image.");
      e.target.value = "";
      return;
    }

    setError("");
    setProfilePicture(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleEdit = () => {
    setEditing(true);
    setDropdownOpen(false);
    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setEditing(false);
    setName(student.name);
    setEmail(student.email);
    setProfilePicture(null);
    setPreview(getImageUrl(student.profile_picture));
    setError("");
    setSuccess("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }

    try {
      setSaving(true);

      const response = await updateStudentProfile({
        name: name.trim(),
        email: email.trim(),
        profile_picture: profilePicture,
      });

      const updatedResponse = await getStudentProfile();
      const updatedStudent = updatedResponse.student;

      setStudent(updatedStudent);
      setName(updatedStudent.name);
      setEmail(updatedStudent.email);
      setPreview(getImageUrl(updatedStudent.profile_picture));
      setProfilePicture(null);
      setImageError(false);
      setEditing(false);

      setSuccess(
        response.message || "Profile updated successfully!"
      );
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="sp-loading">
        Loading profile...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="sp-loading">
        <p>{error || "No profile found."}</p>
        <button
          className="sp-primary-button"
          onClick={handleLogout}
        >
          Back to Login
        </button>
      </div>
    );
  }

  const firstName = student.name?.split(" ")[0] || "Student";
  const initial = firstName.charAt(0).toUpperCase();
  const imageUrl = getImageUrl(student.profile_picture);

  const skills = Array.isArray(student.skills)
    ? student.skills
    : [];

  const interests = Array.isArray(student.interests)
    ? student.interests
    : [];

  const renderAvatar = (small = false) => (
    <div className={`sp-avatar ${small ? "sp-avatar-small" : ""}`}>
      {imageUrl && !imageError ? (
        <img
          src={imageUrl}
          alt={student.name}
          onError={() => setImageError(true)}
        />
      ) : (
        initial
      )}
    </div>
  );

  return (
    <div className="sp-layout">

      {/* SIDEBAR */}
      <StudentSidebar onSettings={handleEdit} />

      {/* MAIN AREA */}
      <div className="sp-main">

        {/* TOP BAR */}
        <header className="sp-topbar">
          <form
            className="sp-search"
            onSubmit={handleSearch}
          >
            <Icon name="search" />

            <input
              type="search"
              placeholder="Search internships..."
              aria-label="Search internships"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          <div className="sp-topbar-right">
            <div className="sp-account">
              <button
                className="sp-account-button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-expanded={dropdownOpen}
              >
                {renderAvatar(true)}
                <span>{firstName}</span>
                <Icon name="chevron" size={15} />
              </button>

              {dropdownOpen && (
                <div className="sp-dropdown">
                  <button onClick={handleEdit}>
                    Edit Profile
                  </button>

                  <button onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PROFILE CONTENT */}
        <main className="sp-content">
          <div className="sp-page-heading">
            <div>
              <h1>Student Profile</h1>
              <p>
                Manage your personal information, education and skills.
              </p>
            </div>

            {!editing && (
              <button
                className="sp-outline-button"
                onClick={handleEdit}
              >
                <Icon name="edit" size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {/* PROFILE INFORMATION */}
          <section className="sp-card sp-information-card">
            <div className="sp-identity">
              {renderAvatar()}

              <div className="sp-identity-details">
                <h2>{student.name}</h2>
                <p>{student.email}</p>

                <span className="sp-role">
                  {student.role || "Student"}
                </span>
              </div>
            </div>

            <div className="sp-information-grid">
              <div className="sp-information-item">
                <span className="sp-information-label">
                  Education
                </span>

                <strong>
                  {student.education || "Not provided"}
                </strong>

                {student.college && (
                  <p>{student.college}</p>
                )}
              </div>

              <div className="sp-information-item">
                <span className="sp-information-label">
                  Location
                </span>

                <strong>
                  {student.location || "Not provided"}
                </strong>
              </div>

              <div className="sp-information-item">
                <span className="sp-information-label">
                  Career Interest
                </span>

                <strong>
                  {student.career_interest || "Not provided"}
                </strong>
              </div>
            </div>
          </section>

          {success && (
            <div className="sp-message sp-success">
              {success}
            </div>
          )}

          {error && (
            <div className="sp-message sp-error">
              {error}
            </div>
          )}

          {/* EDIT PROFILE FORM */}
          {editing && (
            <section className="sp-card sp-edit-card">
              <h2>Edit Personal Information</h2>

              <form onSubmit={handleUpdate}>
                <div className="sp-form-grid">
                  <div className="sp-form-group">
                    <label htmlFor="sp-name">Full Name</label>

                    <input
                      id="sp-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="sp-form-group">
                    <label htmlFor="sp-email">
                      Email Address
                    </label>

                    <input
                      id="sp-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="sp-form-group">
                  <label htmlFor="sp-picture">
                    Profile Picture
                  </label>

                  <input
                    id="sp-picture"
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={handleImageChange}
                  />

                  {preview && (
                    <img
                      className="sp-image-preview"
                      src={preview}
                      alt="Profile preview"
                    />
                  )}
                </div>

                <div className="sp-form-actions">
                  <button
                    type="submit"
                    className="sp-primary-button"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    className="sp-secondary-button"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* PROFILE TABS */}
          <div className="sp-tabs">
            {["Skills", "Interests", "Education", "Experience"].map(
              (tab) => (
                <button
                  key={tab}
                  className={`sp-tab ${
                    activeTab === tab ? "active" : ""
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              )
            )}
          </div>

          {/* SKILLS */}
          {activeTab === "Skills" && (
            <section className="sp-card sp-tab-card">
              <div className="sp-section-heading">
                <h2>Technical Skills</h2>

                <button
                  className="sp-outline-button sp-small-button"
                  disabled
                  title="Skill management is not connected yet"
                >
                  <Icon name="plus" size={15} />
                  Add Skill
                </button>
              </div>

              {skills.length > 0 ? (
                <div className="sp-tags">
                  {skills.map((skill, index) => (
                    <span className="sp-tag" key={index}>
                      <span className="sp-tag-dot" />
                      {typeof skill === "string"
                        ? skill
                        : skill.skill_name || skill.name || "Skill"}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="sp-empty">
                  <p>No technical skills available yet.</p>
                  <button
                    className="sp-text-button"
                    onClick={() => navigate("/skill-assessment")}
                  >
                    Explore Skill Assessments
                  </button>
                </div>
              )}
            </section>
          )}

          {/* INTERESTS */}
          {activeTab === "Interests" && (
            <section className="sp-card sp-tab-card">
              <div className="sp-section-heading">
                <h2>Career Interests</h2>
              </div>

              {interests.length > 0 ? (
                <div className="sp-tags">
                  {interests.map((interest, index) => (
                    <span className="sp-tag" key={index}>
                      <span className="sp-tag-dot" />
                      {typeof interest === "string"
                        ? interest
                        : interest.name || "Interest"}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="sp-empty">
                  No career interests available yet.
                </p>
              )}
            </section>
          )}

          {/* EDUCATION */}
          {activeTab === "Education" && (
            <section className="sp-card sp-tab-card">
              <div className="sp-section-heading">
                <h2>Education</h2>
              </div>

              {student.education ? (
                <div className="sp-education">
                  <h3>{student.education}</h3>
                  <p>{student.college || ""}</p>
                </div>
              ) : (
                <p className="sp-empty">
                  No education information available yet.
                </p>
              )}
            </section>
          )}

          {/* EXPERIENCE */}
          {activeTab === "Experience" && (
            <section className="sp-card sp-tab-card">
              <div className="sp-section-heading">
                <h2>Experience</h2>
              </div>

              <p className="sp-empty">
                {typeof student.experience === "string" &&
                student.experience
                  ? student.experience
                  : "No experience information available yet."}
              </p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default ProfilePage;