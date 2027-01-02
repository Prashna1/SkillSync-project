import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  loginStudent,
  getStudentProfile,
  clearToken,
} from "../services/api";

import studentIllustration from "../assets/hero-image-skill.png";
import "./LoginPage.css";

export default function LoginPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setError("");

    if (!form.email.trim() || !form.password) {
      setError(
        "Please enter both email and password."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await loginStudent({
        email: form.email.trim(),
        password: form.password,
      });

      let student = response?.student;

      if (!student?.role) {
        const profileResponse =
          await getStudentProfile();

        student = profileResponse?.student;
      }

      if (student?.role === "Admin") {
        navigate("/admin", { replace: true });
      } else if (student?.role === "Student") {
        navigate("/dashboard", { replace: true });
      } else {
        clearToken();

        throw new Error(
          "Unable to identify your account role."
        );
      }
    } catch (err) {
      clearToken();

      setError(
        err.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrapper">
      {/* LEFT PANEL */}

      <section className="auth-left">
        <div className="brand">
          <span className="brand-logo">S</span>
          <span>SkillSync</span>
        </div>

        <div className="gateway-label">
          UNIVERSITY STUDENT GATEWAY
        </div>

        <h1 className="hero-heading">
          Build your skills.
          <span>Find your opportunities.</span>
        </h1>

        <p className="hero-description">
          Verify your coursework capabilities,
          complete smart micro-assessments,
          and discover internship opportunities
          that match your skills.
        </p>

        <div className="illustration-container">
          <img
            src={studentIllustration}
            alt="Student learning and developing skills"
            className="student-illustration"
          />
        </div>

        <div className="left-footer">
          <span>Skill-Based Internship Matching</span>
          <span>Student Career Development</span>
        </div>
      </section>

      {/* RIGHT PANEL */}

      <section className="auth-right">
        <div className="login-container">
          <div className="auth-tabs">
            <span className="tab-active">
              Login
            </span>

            <Link to="/register">
              Sign Up
            </Link>
          </div>

          <div className="welcome-section">
            <h2>Welcome back</h2>

            <p>
              Please enter your university or
              personal email to continue.
            </p>
          </div>

          {error && (
            <div
              className="login-error"
              role="alert"
            >
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="login-form-group">
              <label htmlFor="email">
                EMAIL ADDRESS
              </label>

              <div className="login-input-wrapper">
                <span className="input-icon">
                  @
                </span>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="login-form-group">
              <label htmlFor="password">
                PASSWORD
              </label>

              <div className="login-input-wrapper">
                <span className="input-icon">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect
                      x="4"
                      y="11"
                      width="16"
                      height="10"
                      rx="2"
                    />

                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                </span>

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) =>
                    setRemember(e.target.checked)
                  }
                />

                Remember me
              </label>

              <Link to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="or-divider">
            <span></span>
            OR
            <span></span>
          </div>

          <button
            type="button"
            className="google-login"
            disabled
            title="Google login is not available yet"
          >
            <span className="google-g">G</span>
            Continue with Google
          </button>

          <div className="login-footer">
            Don't have an account?

            <Link to="/register">
              Sign Up
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}