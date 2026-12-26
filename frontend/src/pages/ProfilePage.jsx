
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  clearToken,
  getStudentProfile,
  getToken,
  updateStudentProfile,
} from "../services/api";
import "./ProfilePage.css";

function ProfilePage() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState("");
  const [editing, setEditing] = useState(false);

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

        if (response.student.profile_picture) {
          setPreview(
            `http://localhost:5000${response.student.profile_picture}`
          );
        }
      } catch (err) {
        setError(err.message || "Unable to load profile.");
        clearToken();
        navigate("/login");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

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

  const handleCancel = () => {
    setEditing(false);
    setName(student.name);
    setEmail(student.email);
    setProfilePicture(null);
    setPreview(
      student.profile_picture
        ? `http://localhost:5000${student.profile_picture}`
        : ""
    );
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
      setStudent(updatedResponse.student);
      setName(updatedResponse.student.name);
      setEmail(updatedResponse.student.email);

      setPreview(
        updatedResponse.student.profile_picture
          ? `http://localhost:5000${updatedResponse.student.profile_picture}`
          : ""
      );

      setProfilePicture(null);
      setImageError(false);
      setEditing(false);
      setSuccess(response.message || "Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="profile-page">Loading profile...</div>;
  }

  if (!student) {
    return <div className="profile-page">No profile found.</div>;
  }

  const profilePictureUrl = student.profile_picture
    ? `http://localhost:5000${student.profile_picture}`
    : null;

  return (
    <div className="profile-page">
      <div className="profile-card">
        <h1>My Profile</h1>

        <div className="profile-header">
          {profilePictureUrl && !imageError ? (
            <img
              src={profilePictureUrl}
              alt="Profile"
              className="profile-picture"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="profile-picture-placeholder">
              No Picture
            </div>
          )}

          <div className="profile-details">
            <h2>{student.name}</h2>
            <p>{student.email}</p>
            <p>{student.role}</p>
          </div>
        </div>

        <div className="profile-extra">
          <p>
            <strong>Student ID:</strong> {student.student_id}
          </p>

          <p>
            <strong>Joined:</strong>{" "}
            {new Date(student.created_at).toLocaleDateString()}
          </p>
        </div>

        {success && (
          <div className="profile-message success">{success}</div>
        )}

        {error && (
          <div className="profile-message error">{error}</div>
        )}

        {!editing ? (
          <div className="profile-actions">
            <button
              className="profile-btn profile-btn-primary"
              onClick={() => {
                setEditing(true);
                setError("");
                setSuccess("");
              }}
            >
              Edit Profile
            </button>
          </div>
        ) : (
          <form className="profile-edit-form" onSubmit={handleUpdate}>
            <div className="profile-form-group">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-email">Email Address</label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-picture">
                Change Profile Picture
              </label>

              <input
                id="profile-picture"
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleImageChange}
              />

              {preview && (
                <div className="profile-preview">
                  <img src={preview} alt="Profile preview" />
                  <span>Image preview</span>
                </div>
              )}
            </div>

            <div className="profile-actions">
              <button
                type="submit"
                className="profile-btn profile-btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                className="profile-btn profile-btn-secondary"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ProfilePage;
