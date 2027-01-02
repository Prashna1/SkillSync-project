import { Link } from "react-router-dom";
import "./PlatformPages.css";

const features = [
  {
    number: "01",
    title: "Technical Skill Assessment",
    description:
      "Evaluate your technical knowledge through 20 questions across five technical categories.",
    points: [
      "25-minute assessment",
      "Instant results and explanations",
      "Performance history",
    ],
  },
  {
    number: "02",
    title: "Personalized Internship Matching",
    description:
      "Discover internships based on your assessed and self-reported skills.",
    points: [
      "Personalized match percentages",
      "Ranked internship recommendations",
      "Weighted skill requirements",
    ],
  },
  {
    number: "03",
    title: "Skill Gap Analysis",
    description:
      "Understand which skills you already have and which ones you need to improve.",
    points: [
      "Required proficiency comparison",
      "Missing skill identification",
      "Personalized learning suggestions",
    ],
  },
  {
    number: "04",
    title: "Internship Applications",
    description:
      "Apply for suitable internships and manage your applications in one place.",
    points: [
      "Online internship applications",
      "Application status tracking",
      "Withdraw pending applications",
    ],
  },
  {
    number: "05",
    title: "Saved Internships",
    description:
      "Save interesting internship opportunities and revisit them whenever you need.",
    points: [
      "Bookmark internships",
      "Manage saved opportunities",
      "Quick access to internship details",
    ],
  },
  {
    number: "06",
    title: "Student Skill Profile",
    description:
      "Build a personal profile that reflects your technical knowledge and abilities.",
    points: [
      "Assessment-based skills",
      "Self-reported skills",
      "Personalized student dashboard",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="platform-page">
      <section className="platform-hero">
        <div className="platform-container">
          <span className="platform-eyebrow">
            EXPLORE SKILLSYNC
          </span>

          <h1>
            Everything you need to
            <span> build your future.</span>
          </h1>

          <p>
            Discover tools designed to help university
            students understand their skills, identify
            opportunities and prepare for their careers.
          </p>

          <Link
            to="/internships"
            className="platform-button"
          >
            Explore Internships
          </Link>
        </div>
      </section>

      <section className="platform-container platform-section">
        <div className="platform-heading">
          <span className="platform-eyebrow">
            OUR FEATURES
          </span>

          <h2>Designed for your career journey</h2>

          <p>
            From assessing your skills to finding
            your next internship.
          </p>
        </div>

        <div className="platform-feature-grid">
          {features.map((feature) => (
            <article
              className="platform-feature-card"
              key={feature.number}
            >
              <span className="platform-number">
                {feature.number}
              </span>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

              <ul>
                {feature.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="platform-container platform-section">
        <div className="platform-cta">
          <h2>Ready to discover your potential?</h2>

          <p>
            Explore opportunities that align with
            your knowledge and skills.
          </p>

          <Link
            to="/internships"
            className="platform-light-button"
          >
            Find Internships
          </Link>
        </div>
      </section>

      <footer className="platform-footer">
        <span>
          © {new Date().getFullYear()} SkillSync
        </span>

        <Link to="/about">About Us</Link>
        <Link to="/terms">Terms and Conditions</Link>
      </footer>
    </div>
  );
}