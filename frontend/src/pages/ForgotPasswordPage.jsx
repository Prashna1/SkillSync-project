
import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/api";
import "./ForgotPasswordPage.css";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await forgotPassword(email);
      setMessage(response.message || "If your account exists, a password reset link has been sent to your email.");
    } catch (err) {
      setError(err.message || "Unable to send reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="forgot-password-card">
        <div className="forgot-password-icon">🔐</div>

        <span className="forgot-password-label">ACCOUNT RECOVERY</span>

        <h1>Forgot Password?</h1>

        <p>
          Don't worry! Enter the email address associated with your
          SkillSync account and we'll send you a password reset link.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email Address</label>

          <input
            id="email"
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {message && (
            <div className="forgot-password-success">
              {message}
            </div>
          )}

          {error && (
            <div className="forgot-password-error">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        <Link to="/login" className="forgot-password-back">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
