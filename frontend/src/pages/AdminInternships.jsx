import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAllInternships,
  createInternship,
  updateInternship,
  deleteInternship,
  getStudentProfile,
} from "../services/api";

import AdminSkillRequirements from "../components/AdminSkillRequirements";

import "./AdminInternships.css";

const emptyForm = {
  title: "",
  company_name: "",
  description: "",
  required_skills: "",
  location: "",
  internship_type: "",
  application_deadline: "",
};

function AdminInternships() {
  const navigate = useNavigate();

  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const [selectedInternship, setSelectedInternship] =
    useState(null);

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const checkAdminAccess = async () => {
      try {
        const response = await getStudentProfile();

        if (response.student?.role !== "Admin") {
          navigate("/dashboard");
          return;
        }

        setAuthorized(true);

        await fetchInternships();
      } catch {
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
    } catch (err) {
      setError(
        err.message || "Unable to load internships."
      );
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      if (editingId !== null) {
        const response = await updateInternship(
          editingId,
          form
        );

        setSuccess(
          response.message ||
            "Internship updated successfully!"
        );
      } else {
        const response = await createInternship(form);

        setSuccess(
          response.message ||
            "Internship added successfully!"
        );
      }

      resetForm();

      await fetchInternships();
    } catch (err) {
      setError(
        err.message || "Unable to save internship."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (internship) => {
    setSelectedInternship(null);

    setEditingId(internship.internship_id);

    setForm({
      title: internship.title || "",
      company_name: internship.company_name || "",
      description: internship.description || "",
      required_skills: internship.required_skills || "",
      location: internship.location || "",
      internship_type: internship.internship_type || "",
      application_deadline:
        internship.application_deadline
          ? String(
              internship.application_deadline
            ).slice(0, 10)
          : "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleManageSkills = (internship) => {
    setError("");
    setSuccess("");

    setSelectedInternship(internship);

    requestAnimationFrame(() => {
      document
        .getElementById("admin-skill-requirements")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    });
  };

  const handleCloseSkills = () => {
    setSelectedInternship(null);
  };

  const handleDelete = async (id) => {
    if (removingId !== null || submitting) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this internship?"
    );

    if (!confirmed) return;

    try {
      setRemovingId(id);
      setError("");
      setSuccess("");

      const response = await deleteInternship(id);

      setInternships((previous) =>
        previous.filter(
          (internship) =>
            Number(internship.internship_id) !==
            Number(id)
        )
      );

      if (Number(editingId) === Number(id)) {
        resetForm();
      }

      if (
        Number(selectedInternship?.internship_id) ===
        Number(id)
      ) {
        setSelectedInternship(null);
      }

      setSuccess(
        response.message ||
          "Internship deleted successfully!"
      );
    } catch (err) {
      setError(
        err.message || "Unable to delete internship."
      );
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <div className="admin-internships-loading">
        <div className="admin-internships-spinner"></div>

        <p>Checking admin access...</p>
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="admin-internships-page">
      {/* HERO SECTION */}

      <section className="admin-internships-hero">
        <div className="admin-internships-hero-content">
          <span className="admin-internships-label">
            ADMINISTRATION PANEL
          </span>

          <h1>Internship Management</h1>

          <p>
            Create opportunities, manage internship
            listings, and connect students with their
            next career experience.
          </p>

          <div className="admin-internships-summary">
            <div>
              <strong>{internships.length}</strong>

              <span>Total Internships</span>
            </div>

            <div>
              <strong>Skills</strong>

              <span>Matching Management</span>
            </div>
          </div>
        </div>

        <div className="admin-internships-hero-image">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900&auto=format&fit=crop"
            alt="Team collaborating in an office"
          />
        </div>
      </section>

      <main className="admin-internships-content">
        {/* BACK BUTTON */}

        <button
          type="button"
          className="admin-back-button"
          onClick={() => navigate("/admin")}
        >
          Back to Admin Dashboard
        </button>

        {/* ALERTS */}

        {error && (
          <div
            className="admin-alert admin-alert-error"
            role="alert"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="admin-alert admin-alert-success"
            role="status"
          >
            {success}
          </div>
        )}

        {/* CREATE AND UPDATE INTERNSHIP */}

        <section className="admin-internship-form-section">
          <div className="admin-section-heading">
            <div>
              <span>OPPORTUNITY MANAGEMENT</span>

              <h2>
                {editingId !== null
                  ? "Update Internship"
                  : "Create New Internship"}
              </h2>
            </div>

            <p>
              {editingId !== null
                ? "Edit the selected internship information."
                : "Fill in the details to publish a new opportunity."}
            </p>
          </div>

          <form
            className="admin-internship-form"
            onSubmit={handleSubmit}
          >
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label htmlFor="title">
                  Internship Title *
                </label>

                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Web Development Intern"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="company_name">
                  Company Name *
                </label>

                <input
                  id="company_name"
                  name="company_name"
                  value={form.company_name}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="location">
                  Location
                </label>

                <input
                  id="location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="e.g. Kathmandu"
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="internship_type">
                  Internship Type
                </label>

                <select
                  id="internship_type"
                  name="internship_type"
                  value={form.internship_type}
                  onChange={handleChange}
                >
                  <option value="">
                    Select internship type
                  </option>

                  <option value="Remote">
                    Remote
                  </option>

                  <option value="On-site">
                    On-site
                  </option>

                  <option value="Hybrid">
                    Hybrid
                  </option>
                </select>
              </div>

              <div className="admin-form-group">
                <label htmlFor="application_deadline">
                  Application Deadline
                </label>

                <input
                  id="application_deadline"
                  type="date"
                  name="application_deadline"
                  value={form.application_deadline}
                  onChange={handleChange}
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="required_skills">
                  Required Skills (Description)
                </label>

                <input
                  id="required_skills"
                  name="required_skills"
                  value={form.required_skills}
                  onChange={handleChange}
                  placeholder="React, JavaScript, HTML"
                />
              </div>

              <div className="admin-form-group admin-form-full">
                <label htmlFor="description">
                  Internship Description *
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the internship responsibilities and requirements..."
                  rows="6"
                  required
                />
              </div>
            </div>

            <div className="asr-notice">
              After creating an internship, use the
              Manage Skills button to configure
              structured skill requirements for
              personalized student matching.
            </div>

            <div className="admin-form-actions">
              <button
                type="submit"
                className="admin-submit-button"
                disabled={
                  submitting || removingId !== null
                }
              >
                {submitting
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Internship"
                    : "+ Add Internship"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={resetForm}
                  disabled={submitting}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        {/* STRUCTURED SKILL REQUIREMENTS */}

        {selectedInternship && (
          <section
            id="admin-skill-requirements"
            style={{
              scrollMarginTop: "100px",
            }}
          >
            <button
              type="button"
              className="admin-back-button"
              onClick={handleCloseSkills}
            >
              Close Skill Management
            </button>

            <AdminSkillRequirements
              key={selectedInternship.internship_id}
              internshipId={
                selectedInternship.internship_id
              }
              internshipTitle={
                selectedInternship.title
              }
            />
          </section>
        )}

        {/* INTERNSHIP LIST */}

        <section className="admin-internship-list-section">
          <div className="admin-section-heading">
            <div>
              <span>AVAILABLE RECORDS</span>

              <h2>All Internships</h2>
            </div>

            <span className="admin-count">
              {internships.length} Opportunities
            </span>
          </div>

          {internships.length === 0 ? (
            <div className="admin-no-internships">
              <h3>No internships available</h3>

              <p>
                Create your first internship using
                the form above.
              </p>
            </div>
          ) : (
            <div className="admin-internships-grid">
              {internships.map((internship) => (
                <article
                  className="admin-internship-card"
                  key={internship.internship_id}
                >
                  <div className="admin-internship-card-top">
                    <span className="admin-internship-type">
                      {internship.internship_type ||
                        "Internship"}
                    </span>

                    <span className="admin-internship-id">
                      #{internship.internship_id}
                    </span>
                  </div>

                  <h3>{internship.title}</h3>

                  <p className="admin-internship-company">
                    {internship.company_name}
                  </p>

                  <p className="admin-internship-description">
                    {internship.description}
                  </p>

                  <div className="admin-internship-meta">
                    <p>
                      <strong>Location:</strong>{" "}
                      {internship.location ||
                        "Not specified"}
                    </p>

                    <p>
                      <strong>Skills Description:</strong>{" "}
                      {internship.required_skills ||
                        "Not specified"}
                    </p>

                    <p>
                      <strong>Deadline:</strong>{" "}
                      {internship.application_deadline
                        ? String(
                            internship.application_deadline
                          ).slice(0, 10)
                        : "Not specified"}
                    </p>
                  </div>

                  <div className="admin-internship-card-actions">
                    <button
                      type="button"
                      className="admin-edit-button"
                      onClick={() =>
                        handleEdit(internship)
                      }
                      disabled={
                        removingId !== null ||
                        submitting
                      }
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="admin-submit-button"
                      onClick={() =>
                        handleManageSkills(internship)
                      }
                      disabled={
                        removingId !== null ||
                        submitting
                      }
                      style={{
                        flex: 1,
                        padding: "10px 12px",
                        minHeight: "40px",
                      }}
                    >
                      Manage Skills
                    </button>

                    <button
                      type="button"
                      className="admin-delete-button"
                      onClick={() =>
                        handleDelete(
                          internship.internship_id
                        )
                      }
                      disabled={
                        removingId !== null ||
                        submitting ||
                        selectedInternship !== null
                      }
                    >
                      {removingId ===
                      internship.internship_id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminInternships;