import { useEffect, useState, useRef } from "react";
import { getToken } from "../services/api";
import "./AdminSkillRequirements.css";

const API_URL = "http://localhost:5000/api";

async function request(path, method = "GET", body) {
  const token = getToken();

  if (!token) {
    throw new Error("Please log in again.");
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

const emptyForm = {
  skill_id: "",
  required_proficiency: 50,
  importance_weight: 3,
};

export default function AdminSkillRequirements({
  internshipId,
  internshipTitle,
}) {
  const [catalog, setCatalog] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const lock = useRef(false);

  const endpoint = `/internships/${internshipId}/skills`;

  const loadRequirements = async () => {
    const data = await request(endpoint);
    setRequirements(data.skills || []);
  };

  const initialize = async () => {
    try {
      setLoading(true);
      setReady(false);
      setError("");

      const [catalogData, requirementsData] =
        await Promise.all([
          request("/skills"),
          request(endpoint),
        ]);

      setCatalog(catalogData.skills || []);
      setRequirements(requirementsData.skills || []);
      setReady(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setForm(emptyForm);
    setEditingId(null);
    setSuccess("");
    initialize();
  }, [internshipId]);

  const availableSkills = catalog.filter(
    (skill) =>
      !requirements.some(
        (item) =>
          Number(item.skill_id) === Number(skill.skill_id)
      )
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (skill) => {
    setEditingId(skill.skill_id);

    setForm({
      skill_id: String(skill.skill_id),
      required_proficiency: Number(
        skill.required_proficiency
      ),
      importance_weight: Number(
        skill.importance_weight
      ),
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (lock.current || !ready) return;

    const skillId = Number(form.skill_id);
    const proficiency = Number(
      form.required_proficiency
    );
    const weight = Number(form.importance_weight);

    if (!Number.isInteger(skillId) || skillId < 1) {
      setError("Please select a skill.");
      return;
    }

    if (
      !Number.isInteger(proficiency) ||
      proficiency < 1 ||
      proficiency > 100
    ) {
      setError(
        "Minimum proficiency must be between 1 and 100."
      );
      return;
    }

    if (
      !Number.isInteger(weight) ||
      weight < 1 ||
      weight > 5
    ) {
      setError("Importance weight must be between 1 and 5.");
      return;
    }

    lock.current = true;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        required_proficiency: proficiency,
        importance_weight: weight,
      };

      if (editingId !== null) {
        await request(
          `${endpoint}/${editingId}`,
          "PUT",
          payload
        );

        setSuccess("Skill requirement updated.");
      } else {
        await request(endpoint, "POST", {
          skill_id: skillId,
          ...payload,
        });

        setSuccess("Skill requirement added.");
      }

      resetForm();

      try {
        await loadRequirements();
      } catch {
        setReady(false);
        setError(
          "Changes were saved, but the list could not refresh."
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
      lock.current = false;
    }
  };

  const handleRemove = async (skill) => {
    if (lock.current || !ready) return;

    const confirmed = window.confirm(
      `Remove ${skill.skill_name} from this internship?`
    );

    if (!confirmed) return;

    lock.current = true;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await request(
        `${endpoint}/${skill.skill_id}`,
        "DELETE"
      );

      if (
        Number(editingId) === Number(skill.skill_id)
      ) {
        resetForm();
      }

      setSuccess("Skill requirement removed.");

      try {
        await loadRequirements();
      } catch {
        setReady(false);
        setError(
          "Skill removed, but the list could not refresh."
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
      lock.current = false;
    }
  };

  const weightLabels = {
    1: "Low",
    2: "Minor",
    3: "Medium",
    4: "High",
    5: "Essential",
  };

  return (
    <section className="asr-container">
      <div className="asr-heading">
        <span>SKILL-BASED MATCHING</span>

        <h2>Skill Requirements</h2>

        <p>{internshipTitle}</p>
      </div>

      <p className="asr-description">
        Define the technical skills and proficiency
        levels required for this internship.
      </p>

      {error && (
        <div className="asr-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="asr-success" role="status">
          {success}
        </div>
      )}

      {loading ? (
        <p className="asr-description">
          Loading skill requirements...
        </p>
      ) : !ready ? (
        <button
          type="button"
          className="asr-secondary"
          onClick={initialize}
        >
          Retry
        </button>
      ) : (
        <>
          <form
            className="asr-form"
            onSubmit={handleSubmit}
          >
            <h3>
              {editingId !== null
                ? "Edit Requirement"
                : "Add Skill Requirement"}
            </h3>

            <div className="asr-form-grid">
              <div className="asr-field">
                <label htmlFor="asr-skill">
                  Technical Skill
                </label>

                <select
                  id="asr-skill"
                  name="skill_id"
                  value={form.skill_id}
                  onChange={handleChange}
                  disabled={
                    editingId !== null || saving
                  }
                  required
                >
                  <option value="">
                    Select a skill
                  </option>

                  {(editingId !== null
                    ? requirements.filter(
                        (skill) =>
                          Number(skill.skill_id) ===
                          Number(editingId)
                      )
                    : availableSkills
                  ).map((skill) => (
                    <option
                      key={skill.skill_id}
                      value={skill.skill_id}
                    >
                      {skill.skill_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="asr-field">
                <label htmlFor="asr-proficiency">
                  Minimum Proficiency (%)
                </label>

                <input
                  id="asr-proficiency"
                  type="number"
                  name="required_proficiency"
                  min="1"
                  max="100"
                  step="1"
                  value={form.required_proficiency}
                  onChange={handleChange}
                  disabled={saving}
                  required
                />
              </div>

              <div className="asr-field">
                <label htmlFor="asr-weight">
                  Importance Weight
                </label>

                <select
                  id="asr-weight"
                  name="importance_weight"
                  value={form.importance_weight}
                  onChange={handleChange}
                  disabled={saving}
                  required
                >
                  <option value="1">1 - Low</option>
                  <option value="2">2 - Minor</option>
                  <option value="3">3 - Medium</option>
                  <option value="4">4 - High</option>
                  <option value="5">5 - Essential</option>
                </select>
              </div>
            </div>

            <p className="asr-description">
              Skills with higher importance weights
              contribute more to the student's match score.
            </p>

            <div className="asr-actions">
              <button
                type="submit"
                className="asr-primary"
                disabled={
                  saving ||
                  (editingId === null &&
                    availableSkills.length === 0)
                }
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Requirement"
                    : "Add Requirement"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="asr-secondary"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="asr-list-heading">
            <h3>Current Requirements</h3>

            <span>
              {requirements.length} Skills
            </span>
          </div>

          {requirements.length === 0 ? (
            <div className="asr-empty">
              No structured skill requirements have
              been added to this internship.
            </div>
          ) : (
            <div className="asr-table-wrapper">
              <table className="asr-table">
                <thead>
                  <tr>
                    <th>Skill</th>
                    <th>Min. Proficiency</th>
                    <th>Importance</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {requirements.map((skill) => (
                    <tr key={skill.skill_id}>
                      <td>
                        <strong>
                          {skill.skill_name}
                        </strong>

                        <small>
                          {skill.category}
                        </small>
                      </td>

                      <td>
                        <div className="asr-score">
                          {skill.required_proficiency}%
                        </div>

                        <div className="asr-track">
                          <div
                            className="asr-fill"
                            style={{
                              width:
                                `${skill.required_proficiency}%`,
                            }}
                          />
                        </div>
                      </td>

                      <td>
                        <span className="asr-weight">
                          {skill.importance_weight}/5
                          {" - "}
                          {
                            weightLabels[
                              skill.importance_weight
                            ]
                          }
                        </span>
                      </td>

                      <td>
                        <div className="asr-row-actions">
                          <button
                            type="button"
                            className="asr-edit"
                            onClick={() =>
                              handleEdit(skill)
                            }
                            disabled={saving}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="asr-remove"
                            onClick={() =>
                              handleRemove(skill)
                            }
                            disabled={saving}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="asr-notice">
            Updated skill requirements will be used
            when calculating student internship
            recommendations.
          </div>
        </>
      )}
    </section>
  );
}