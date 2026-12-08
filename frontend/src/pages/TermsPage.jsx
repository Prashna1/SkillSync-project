import { Link } from "react-router-dom";

export default function TermsPage() {
  return (
    <div className="page-container">
      <div className="terms-card">
        <h1>Terms and Conditions</h1>
        <p>Last updated: December 2026</p>

        <h2>1. Acceptance of Terms</h2>
        <p>
          By creating an account or using SkillSync, you agree to follow these
          Terms and Conditions. SkillSync is a university student internship
          matching platform designed to connect students with skill-based
          opportunities.
        </p>

        <h2>2. Student Accounts &amp; Accuracy</h2>
        <p>
          You must provide accurate information (such as your name and email)
          when registering. You are responsible for keeping your password
          confidential and for all activity under your account.
        </p>

        <h2>3. Privacy &amp; Data Protection</h2>
        <p>
          Your password is stored securely using bcrypt hashing and is never
          stored in plain text. Authentication uses JSON Web Tokens (JWT) so
          only you can access your protected profile details.
        </p>

        <h2>4. Acceptable Use</h2>
        <p>
          You agree not to misuse the platform, attempt unauthorized access to
          other students&apos; accounts, or submit false skill information.
        </p>

        <div style={{ marginTop: "2rem" }}>
          <Link to="/register" className="btn btn-primary">
            Back to Registration
          </Link>
        </div>
      </div>
    </div>
  );
}
