
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  clearToken,
  getStudentProfile,
  getToken,
} from "../services/api";

function ProfilePage() {
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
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
      } catch (err) {
        setError(err.message || "Unable to load profile.");
        clearToken();
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  if (loading) {
    return <div className="profile-page">Loading profile...</div>;
  }

  if (error) {
    return <div className="profile-page">{error}</div>;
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
      </div>
    </div>
  );
}

export default ProfilePage;
