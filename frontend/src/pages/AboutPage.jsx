import { Link } from "react-router-dom";
import "./PlatformPages.css";

const steps = [
  {
    number: "01",
    title: "Create Your Profile",
    description:
      "Register and build your personal student skill profile.",
  },
  {
    number: "02",
    title: "Assess Your Skills",
    description:
      "Complete a technical assessment to understand your strengths and improvement areas.",
  },
  {
    number: "03",
    title: "Discover Your Matches",
    description:
      "Explore internship recommendations based on your skills and internship requirements.",
  },
  {
    number: "04",
    title: "Apply and Grow",
    description:
      "Apply for internships, track your applications and continue developing your skills.",
  },
];

export default function AboutPage() {
  return (
    <div className="platform-page">
      <section className="platform-hero">
        <div className="platform-container">
          <span className="platform-eyebrow">
            ABOUT SKILLSYNC
          </span>

          <h1>
            Connecting skills
            <span> with opportunities.</span>
          </h1>

          <p>
            SkillSync is a skill-based internship
            platform designed to help university
            students prepare for their professional
            careers.
          </p>

          <Link
            to="/features"
            className="platform-button"
          >
            Discover Our Features
          </Link>
        </div>
      </section>

      <section className="platform-container platform-section">
        <div className="platform-about-intro">
          <div>
            <span className="platform-eyebrow">
              OUR STORY
            </span>

            <h2>
              Bridging the gap between education
              and employment.
            </h2>
          </div>

          <div>
            <p>
              Finding a suitable internship can be
              challenging for university students,
              especially when they are unsure which
              opportunities match their technical
              abilities.
            </p>

            <p>
              SkillSync addresses this challenge by
              combining technical skill assessments,
              student skill profiles and personalized
              internship recommendations in one
              platform.
            </p>

            <p>
              Our matching system compares student
              skills with internship requirements to
              help students make more informed career
              decisions.
            </p>
          </div>
        </div>

        <div className="platform-mission-grid">
          <article className="platform-feature-card">
            <span className="platform-eyebrow">
              OUR MISSION
            </span>

            <h3>Empower students</h3>

            <p>
              Help university students understand
              their abilities, identify skill gaps
              and discover relevant internship
              opportunities.
            </p>
          </article>

          <article className="platform-feature-card">
            <span className="platform-eyebrow">
              OUR VISION
            </span>

            <h3>Make career discovery accessible</h3>

            <p>
              Create a student-focused platform where
              career exploration is guided by skills,
              learning and personal development.
            </p>
          </article>
        </div>
      </section>

      <section className="platform-container platform-section">
        <div className="platform-heading">
          <span className="platform-eyebrow">
            YOUR JOURNEY
          </span>

          <h2>How SkillSync works</h2>

          <p>
            Four simple steps towards your next
            internship.
          </p>
        </div>

        <div className="platform-steps-grid">
          {steps.map((step) => (
            <article
              className="platform-feature-card"
              key={step.number}
            >
              <span className="platform-number">
                {step.number}
              </span>

              <h3>{step.title}</h3>

              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="platform-container platform-section">
        <div className="platform-notice">
          <h3>Understanding your match score</h3>

          <p>
            SkillSync match percentages represent
            compatibility between available student
            skill information and internship
            requirements. They do not guarantee
            employment or internship acceptance.
            Self-reported skills are not independently
            verified.
          </p>
        </div>
      </section>

      <section className="platform-container platform-section">
        <div className="platform-cta">
          <h2>Your future starts with your skills.</h2>

          <p>
            Build your knowledge, discover your
            strengths and explore new opportunities.
          </p>

          <Link
            to="/internships"
            className="platform-light-button"
          >
            Explore Opportunities
          </Link>
        </div>
      </section>

      <footer className="platform-footer">
        <span>
          © {new Date().getFullYear()} SkillSync
        </span>

        <Link to="/features">Features</Link>
        <Link to="/terms">Terms and Conditions</Link>
      </footer>
    </div>
  );
}