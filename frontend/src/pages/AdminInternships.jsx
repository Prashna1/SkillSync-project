
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAllInternships,
  createInternship,
  updateInternship,
  deleteInternship,
  getStudentProfile,
} from "../services/api";

function AdminInternships() {
  const navigate = useNavigate();

  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    company_name: "",
    description: "",
    required_skills: "",
    location: "",
    internship_type: "",
    application_deadline: "",
  });

  // Check admin permission before loading the page
  useEffect(() => {
    const checkAdminAccess = async () => {
      try {
        const response = await getStudentProfile();

        if (response.student?.role !== "Admin") {
          navigate("/dashboard");
          return;
        }

        await fetchInternships();
      } catch (error) {
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    checkAdminAccess();
  }, [navigate]);

  const fetchInternships = async () => {
    try {
      const response = await getAllInternships();
      setInternships(response.internships || []);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setForm({
      title: "",
      company_name: "",
      description: "",
      required_skills: "",
      location: "",
      internship_type: "",
      application_deadline: "",
    });

    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await updateInternship(editingId, form);
        alert("Internship updated successfully!");
      } else {
        await createInternship(form);
        alert("Internship added successfully!");
      }

      resetForm();
      await fetchInternships();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleEdit = (internship) => {
    setEditingId(internship.internship_id);

    setForm({
      title: internship.title || "",
      company_name: internship.company_name || "",
      description: internship.description || "",
      required_skills: internship.required_skills || "",
      location: internship.location || "",
      internship_type: internship.internship_type || "",
      application_deadline: internship.application_deadline
        ? String(internship.application_deadline).slice(0, 10)
        : "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this internship?"
    );

    if (!confirmDelete) return;

    try {
      await deleteInternship(id);
      alert("Internship deleted successfully!");
      await fetchInternships();
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) {
    return <h2>Checking admin access...</h2>;
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: "850px" }}>
        <h1>Internship Management</h1>

        <p className="auth-subtitle">
          Add, update and manage internship opportunities.
        </p>

        <button
          type="button"
          onClick={() => navigate("/admin")}
        >
          Back to Admin Dashboard
        </button>

        <hr />

        <h2>{editingId ? "Update Internship" : "Add New Internship"}</h2>

        <form onSubmit={handleSubmit}>
          <label>Internship Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Web Development Intern"
            required
          />

          <label>Company Name</label>
          <input
            name="company_name"
            value={form.company_name}
            onChange={handleChange}
            placeholder="Company name"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Internship description"
            required
          />

          <label>Required Skills</label>
          <input
            name="required_skills"
            value={form.required_skills}
            onChange={handleChange}
            placeholder="React, JavaScript, HTML"
          />

          <label>Location</label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g. Kathmandu"
          />

          <label>Internship Type</label>
          <select
            name="internship_type"
            value={form.internship_type}
            onChange={handleChange}
          >
            <option value="">Select type</option>
            <option value="Remote">Remote</option>
            <option value="On-site">On-site</option>
            <option value="Hybrid">Hybrid</option>
          </select>

          <label>Application Deadline</label>
          <input
            type="date"
            name="application_deadline"
            value={form.application_deadline}
            onChange={handleChange}
          />

          <button type="submit">
            {editingId ? "Update Internship" : "Add Internship"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </form>

        <hr />

        <h2>All Internships ({internships.length})</h2>

        {internships.length === 0 ? (
          <p>No internships available yet.</p>
        ) : (
          internships.map((internship) => (
            <div
              key={internship.internship_id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "15px",
              }}
            >
              <h3>{internship.title}</h3>

              <p>
                <strong>Company:</strong> {internship.company_name}
              </p>

              <p>{internship.description}</p>

              <p>
                <strong>Required Skills:</strong>{" "}
                {internship.required_skills || "Not specified"}
              </p>

              <p>
                <strong>Location:</strong>{" "}
                {internship.location || "Not specified"}
              </p>

              <p>
                <strong>Type:</strong>{" "}
                {internship.internship_type || "Not specified"}
              </p>

              <p>
                <strong>Deadline:</strong>{" "}
                {internship.application_deadline
                  ? String(internship.application_deadline).slice(0, 10)
                  : "Not specified"}
              </p>

              <button onClick={() => handleEdit(internship)}>
                Edit
              </button>

              <button
                onClick={() =>
                  handleDelete(internship.internship_id)
                }
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AdminInternships;
