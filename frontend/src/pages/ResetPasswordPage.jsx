
import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { resetPassword } from "../services/api";
import "./ResetPasswordPage.css";

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!token) {
      setError("Invalid or missing password reset link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await resetPassword(token, password);

      setMessage(response.message || "Your password has been reset successfully.");

      setTimeout(() => {
        navigate("/login");
      }, 2500);
    } catch (err) {
      setError(err.message || "Unable to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-password-page">
      <div className="reset-password-card">
        <div className="reset-password-icon">🔑</div>

        <span className="reset-password-label">ACCOUNT SECURITY</span>

        <h1>Create New Password</h1>

        <p>
          Choose a strong new password for your SkillSync account.
        </p>

        {!token && (
          <div className="reset-password-error">
            Invalid or missing reset link. Please request a new one.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="new-password">New Password</label>

          <input
            id="new-password"
            type="password"
            placeholder="Enter new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />

          <label htmlFor="confirm-password">Confirm New Password</label>

          <input
            id="confirm-password"
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={8}
          />

          {error && (
            <div className="reset-password-error">{error}</div>
          )}

          {message && (
            <div className="reset-password-success">{message}</div>
          )}

          <button type="submit" disabled={loading || !token}>
            {loading ? "Updating..." : "Reset Password"}
          </button>
        </form>

        <Link to="/login" className="reset-password-back">
          ← Back to Login
        </Link>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
