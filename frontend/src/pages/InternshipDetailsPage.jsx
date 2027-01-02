import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getInternshipById,
  getStudentProfile,
  getToken,
  applyForInternship,
  saveInternship,
  getMySavedInternships,
  removeSavedInternship,
  getMyApplications,
} from "../services/api";

import InternshipSkillMatch from "../components/InternshipSkillMatch";

import "./InternshipDetailsPage.css";

export default function InternshipDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [role, setRole] = useState("");

  const [showApplicationForm, setShowApplicationForm] =
    useState(false);

  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [applicationMessage, setApplicationMessage] =
    useState("");

  const [applicationError, setApplicationError] =
    useState("");

  const [isApplied, setIsApplied] = useState(false);

  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const [savedReady, setSavedReady] = useState(false);
  const [applicationReady, setApplicationReady] =
    useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  // LOAD INTERNSHIP AND USER INFORMATION

  useEffect(() => {
    let active = true;

    if (!getToken()) {
      navigate("/login");
      return;
    }

    const loadInternship = async () => {
      setLoading(true);
      setError("");
      setInternship(null);
      setRole("");
      setIsSaved(false);
      setIsApplied(false);
      setSavedReady(false);
      setApplicationReady(false);
      setShowApplicationForm(false);
      setCoverLetter("");
      setSaveMessage("");
      setSaveError("");
      setApplicationMessage("");
      setApplicationError("");

      try {
        const profileResponse =
          await getStudentProfile();

        const currentRole =
          profileResponse.student?.role;

        if (!currentRole) {
          throw new Error(
            "Unable to identify your account."
          );
        }

        const internshipResponse =
          await getInternshipById(id);

        if (!active) return;

        setRole(currentRole);

        setInternship(
          internshipResponse.internship
        );

        if (currentRole === "Student") {
          const [savedResult, applicationResult] =
            await Promise.allSettled([
              getMySavedInternships(),
              getMyApplications(),
            ]);

          if (!active) return;

          // CHECK SAVED INTERNSHIP STATUS

          if (
            savedResult.status === "fulfilled" &&
            Array.isArray(
              savedResult.value.savedInternships
            )
          ) {
            const savedList =
              savedResult.value.savedInternships;

            setIsSaved(
              savedList.some(
                (item) =>
                  Number(item.internship_id) ===
                  Number(id)
              )
            );

            setSavedReady(true);
          } else {
            setSaveError(
              "Unable to check saved internship status."
            );
          }

          // CHECK APPLICATION STATUS

          if (
            applicationResult.status === "fulfilled"
          ) {
            const applicationList =
              applicationResult.value.applications ||
              applicationResult.value.myApplications;

            if (Array.isArray(applicationList)) {
              setIsApplied(
                applicationList.some(
                  (item) =>
                    Number(item.internship_id) ===
                      Number(id) &&
                    String(item.status).toLowerCase() !==
                      "withdrawn"
                )
              );

              setApplicationReady(true);
            } else {
              setApplicationError(
                "Unable to identify application status."
              );
            }
          } else {
            setApplicationError(
              "Unable to check application status."
            );
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.message ||
              "Unable to load internship."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadInternship();

    return () => {
      active = false;
    };
  }, [id, navigate, refreshKey]);

  // SAVE OR REMOVE INTERNSHIP

  const handleSaveInternship = async () => {
    if (
      role !== "Student" ||
      saving ||
      !savedReady
    ) {
      return;
    }

    try {
      setSaving(true);
      setSaveError("");
      setSaveMessage("");

      if (isSaved) {
        const response =
          await removeSavedInternship(id);

        setIsSaved(false);

        setSaveMessage(
          response.message ||
            "Internship removed from saved list."
        );
      } else {
        const response = await saveInternship(id);

        setIsSaved(true);

        setSaveMessage(
          response.message ||
            "Internship saved successfully!"
        );
      }
    } catch (err) {
      setSaveError(
        err.message ||
          "Unable to update saved internship."
      );
    } finally {
      setSaving(false);
    }
  };

  // CHECK APPLICATION DEADLINE

  const deadline = internship?.application_deadline
    ? String(
        internship.application_deadline
      ).slice(0, 10)
    : null;

  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  const isExpired =
    deadline !== null && deadline < today;

  // APPLY FOR INTERNSHIP

  const handleApply = async (e) => {
    e.preventDefault();

    if (
      role !== "Student" ||
      submitting ||
      isApplied ||
      isExpired ||
      !applicationReady
    ) {
      return;
    }

    if (!coverLetter.trim()) {
      setApplicationError(
        "Please enter your cover letter."
      );

      return;
    }

    try {
      setSubmitting(true);
      setApplicationError("");
      setApplicationMessage("");

      const response = await applyForInternship(
        id,
        coverLetter.trim()
      );

      setApplicationMessage(
        response.message ||
          "Application submitted successfully!"
      );

      setIsApplied(true);
      setCoverLetter("");
      setShowApplicationForm(false);
    } catch (err) {
      setApplicationError(
        err.message ||
          "Unable to submit your application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // LOADING STATE

  if (loading) {
    return (
      <div className="details-loading">
        Loading internship...
      </div>
    );
  }

  // ERROR STATE

  if (error || !internship) {
    return (
      <div className="details-error">
        <h2>Unable to Load Internship</h2>

        <p>
          {error ||
            "This internship is unavailable."}
        </p>

        <button
          onClick={() => navigate("/internships")}
        >
          Back to Internships
        </button>
      </div>
    );
  }

  const skills = internship.required_skills
    ? internship.required_skills
        .split(/[,;]+/)
        .map((skill) => skill.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="details-page">
      <div className="details-container">
        {/* BACK BUTTON */}

        <button
          className="details-back"
          onClick={() => navigate("/internships")}
        >
          Back to Internships
        </button>

        <div className="details-card">
          {/* INTERNSHIP HEADER */}

          <div className="details-header">
            <div className="details-logo">
              {internship.company_name
                ?.charAt(0)
                .toUpperCase() || "C"}
            </div>

            <div>
              <span className="details-type">
                {internship.internship_type ||
                  "Internship"}
              </span>

              <h1>{internship.title}</h1>

              <p>{internship.company_name}</p>
            </div>
          </div>

          <hr />

          {/* INTERNSHIP INFORMATION */}

          <div className="details-info">
            <div>
              <small>Location</small>

              <strong>
                {internship.location ||
                  "Not specified"}
              </strong>
            </div>

            <div>
              <small>Internship Type</small>

              <strong>
                {internship.internship_type ||
                  "Not specified"}
              </strong>
            </div>

            <div>
              <small>Application Deadline</small>

              <strong>
                {deadline || "Not specified"}
              </strong>
            </div>
          </div>

          {isExpired && (
            <div className="alert alert-error">
              The application deadline for this
              internship has passed.
            </div>
          )}

          <hr />

          {/* INTERNSHIP DESCRIPTION */}

          <section className="details-section">
            <h2>About the Internship</h2>

            <p className="details-description">
              {internship.description ||
                "No description provided."}
            </p>
          </section>

          {/* STRUCTURED SKILL MATCHING */}

          <InternshipSkillMatch
            key={`${id}-${role}`}
            internshipId={id}
            role={role}
          />

          {/* ORIGINAL SKILL DESCRIPTION */}

          {skills.length > 0 && (
            <section className="details-section">
              <h2>Additional Skill Description</h2>

              <p>
                General skills listed by the
                administrator.
              </p>

              <div className="details-skills">
                {skills.map((skill, index) => (
                  <span key={index}>
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* ADDITIONAL INFORMATION */}

          <section className="details-section">
            <h2>Internship Information</h2>

            <p>
              <strong>Company:</strong>{" "}
              {internship.company_name}
            </p>

            <p>
              <strong>Location:</strong>{" "}
              {internship.location ||
                "Not specified"}
            </p>

            <p>
              <strong>Type:</strong>{" "}
              {internship.internship_type ||
                "Not specified"}
            </p>
          </section>

          {/* APPLICATION AND SAVE MESSAGES */}

          {applicationMessage && (
            <div
              className="alert alert-success"
              role="status"
            >
              {applicationMessage}
            </div>
          )}

          {applicationError && (
            <div
              className="alert alert-error"
              role="alert"
            >
              {applicationError}
            </div>
          )}

          {saveMessage && (
            <div
              className="alert alert-success"
              role="status"
            >
              {saveMessage}
            </div>
          )}

          {saveError && (
            <div
              className="alert alert-error"
              role="alert"
            >
              {saveError}
            </div>
          )}

          {/* RETRY STATUS CHECK */}

          {role === "Student" &&
            (!savedReady || !applicationReady) && (
              <button
                type="button"
                className="details-back"
                disabled={saving || submitting}
                onClick={() =>
                  setRefreshKey(
                    (previous) => previous + 1
                  )
                }
              >
                Retry Status Check
              </button>
            )}

          {/* APPLICATION FORM */}

          {role === "Student" &&
            showApplicationForm &&
            !isApplied &&
            !isExpired &&
            applicationReady && (
              <form
                className="application-form"
                onSubmit={handleApply}
              >
                <h2>Apply for this Internship</h2>

                <label htmlFor="coverLetter">
                  Cover Letter
                </label>

                <textarea
                  id="coverLetter"
                  value={coverLetter}
                  onChange={(e) =>
                    setCoverLetter(e.target.value)
                  }
                  placeholder="Introduce yourself and explain why you are interested in this internship..."
                  rows="6"
                  required
                  disabled={submitting}
                />

                <button
                  type="submit"
                  className="details-apply"
                  disabled={submitting}
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit Application"}
                </button>

                <button
                  type="button"
                  className="details-save"
                  onClick={() => {
                    setShowApplicationForm(false);
                    setApplicationError("");
                  }}
                  disabled={submitting}
                >
                  Cancel
                </button>
              </form>
            )}

          {/* STUDENT ACTIONS */}

          {role === "Student" && (
            <div className="details-actions">
              <button
                type="button"
                className="details-save"
                onClick={handleSaveInternship}
                disabled={saving || !savedReady}
              >
                {saving
                  ? "Please wait..."
                  : isSaved
                    ? "Saved (Remove)"
                    : "Save Internship"}
              </button>

              {isApplied ? (
                <button
                  type="button"
                  className="details-apply"
                  onClick={() =>
                    navigate("/my-applications")
                  }
                >
                  Applied - View Application
                </button>
              ) : isExpired ? (
                <button
                  type="button"
                  className="details-apply"
                  disabled
                >
                  Applications Closed
                </button>
              ) : (
                !showApplicationForm && (
                  <button
                    type="button"
                    className="details-apply"
                    disabled={!applicationReady}
                    onClick={() => {
                      setApplicationError("");
                      setApplicationMessage("");
                      setShowApplicationForm(true);
                    }}
                  >
                    Apply Now
                  </button>
                )
              )}
            </div>
          )}

          {/* ADMIN NOTICE */}

          {role === "Admin" && (
            <div className="details-admin-notice">
              You are viewing this internship as an
              administrator. Personalized matching
              and student applications are only
              available to student accounts.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}