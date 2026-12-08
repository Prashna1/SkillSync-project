import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <span className="badge">Skill-Based Internship Matching</span>
          <h1>Find internships that match your real skills</h1>
          <p>
            SkillSync connects university students with meaningful internships
            based on verified technical and soft skills—not just resumes.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">
              Create Free Account
            </Link>
            <Link to="/login" className="btn btn-outline">
              Log in
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Why SkillSync?</h2>
          <p className="section-subtitle">
            Built for students preparing for their first industry internship.
          </p>

          <div className="card-grid">
            <div className="card">
              <h3>1. Skill-First Profiles</h3>
              <p>
                Highlight the programming languages, tools, and projects you
                actually know.
              </p>
            </div>
            <div className="card">
              <h3>2. Smart Matching</h3>
              <p>
                Discover internship opportunities aligned with your current
                skill level and learning goals.
              </p>
            </div>
            <div className="card">
              <h3>3. Secure JWT Auth</h3>
              <p>
                Your account is protected with bcrypt password hashing and
                automatic JWT session handling.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
