
import { Link } from "react-router-dom";
import "./FeaturesPage.css";

const features = [
  {
    number: "01",
    category: "ASSESSMENT",
    title: "Skill Assessment",
    description:
      "Evaluate your technical knowledge through skill-based assessments and discover where you can improve.",
    link: "/skill-assessment",
    action: "Start Assessment",
    className: "assessment",
  },
  {
    number: "02",
    category: "OPPORTUNITIES",
    title: "Explore Internships",
    description:
      "Discover internship opportunities that match your interests, skills, and career goals.",
    link: "/internships",
    action: "Browse Internships",
    className: "internships",
  },
  {
    number: "03",
    category: "APPLICATIONS",
    title: "Application Tracking",
    description:
      "Keep track of your submitted internship applications and check their latest status.",
    link: "/my-applications",
    action: "View Applications",
    className: "applications",
  },
  {
    number: "04",
    category: "BOOKMARKS",
    title: "Saved Internships",
    description:
      "Save interesting internship opportunities and easily find them whenever you need them.",
    link: "/my-saved-internships",
    action: "View Saved",
    className: "saved",
  },
  {
    number: "05",
    category: "PERSONAL INFORMATION",
    title: "Student Profile",
    description:
      "Manage your personal information and keep your student profile updated.",
    link: "/profile",
    action: "Manage Profile",
    className: "profile",
  },
  {
    number: "06",
    category: "OVERVIEW",
    title: "Student Dashboard",
    description:
      "Get an overview of your SkillSync activity and access your student account.",
    link: "/dashboard",
    action: "Open Dashboard",
    className: "dashboard",
  },
];

export default function FeaturesPage() {
  return (
    <div className="features-page">
      <section className="features-hero">
        <div className="features-hero-content">
          <span className="features-eyebrow">
            YOUR STUDENT WORKSPACE
          </span>

          <h1>
            Everything you need to
            <span> move your career forward.</span>
          </h1>

          <p>
            Explore the tools available in SkillSync to assess your
            abilities, discover internships, manage applications,
            and prepare for your professional future.
          </p>

          <div className="features-hero-actions">
            <Link
              to="/skill-assessment"
              className="features-primary-button"
            >
              Explore Skill Assessment
              <span>→</span>
            </Link>

            <Link
              to="/internships"
              className="features-secondary-button"
            >
              Browse Internships
            </Link>
          </div>
        </div>

        <div className="features-hero-decoration">
          <div className="features-decoration-circle circle-one"></div>
          <div className="features-decoration-circle circle-two"></div>

          <div className="features-decoration-card">
            <span className="decoration-label">YOUR NEXT STEP</span>
            <div className="decoration-line"></div>
            <strong>Build skills.</strong>
            <strong>Find opportunities.</strong>
            <strong>Grow your future.</strong>
            <span className="decoration-footer">
              Your journey starts here.
            </span>
          </div>
        </div>
      </section>

      <section className="features-content">
        <div className="features-section-heading">
          <div>
            <span className="features-eyebrow">SKILLSYNC TOOLS</span>
            <h2>Explore Student Features</h2>
            <p>
              Everything is organised in one place to help you
              manage your internship journey.
            </p>
          </div>

          <span className="features-count">
            {features.length} FEATURES AVAILABLE
          </span>
        </div>

        <div className="features-grid">
          {features.map((feature) => (
            <article
              className={`feature-card ${feature.className}`}
              key={feature.number}
            >
              <div className="feature-card-top">
                <span className="feature-number">
                  {feature.number}
                </span>
                <span className="feature-category">
                  {feature.category}
                </span>
              </div>

              <div className="feature-card-body">
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>

              <Link
                to={feature.link}
                className="feature-card-link"
              >
                {feature.action}
                <span>→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="features-bottom">
        <div>
          <span className="features-eyebrow">YOUR FUTURE STARTS NOW</span>
          <h2>Ready to discover your potential?</h2>
          <p>
            Start with a skill assessment and take the next step
            towards finding an internship that suits you.
          </p>
        </div>

        <Link
          to="/skill-assessment"
          className="features-primary-button"
        >
          Get Started <span>→</span>
        </Link>
      </section>
    </div>
  );
}
