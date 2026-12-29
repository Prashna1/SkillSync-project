
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./LandingPage.css";

export default function LandingPage() {
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;

    const sectionId = location.hash.substring(1);

    const timer = setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [location.pathname, location.hash]);

  return (
    <main className="landing-page">

      <section className="hero" id="home">
        <div className="hero-content">

          <img
            src="/skillsync-logo.jpg"
            alt="SkillSync logo"
            className="hero-logo"
          />

          <h1>
            Find Internships That Match Your
            <span> Real Skills</span>
          </h1>

          <p>
            SkillSync connects university students with meaningful
            internship opportunities based on their technical skills,
            soft skills, and interests.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="hero-primary-button">
              Create Free Account
            </Link>

            <Link to="/login" className="hero-secondary-button">
              Log In
            </Link>
          </div>

        </div>
      </section>

      <section className="landing-section" id="features">
        <div className="landing-container">

          <div className="section-heading">
            <span className="section-label">OUR FEATURES</span>
            <h2>Why Choose SkillSync?</h2>
            <p>
              Everything students need to discover opportunities
              and prepare for their professional journey.
            </p>
          </div>

          <div className="feature-grid">

            <article className="feature-card">
              <div className="feature-number">01</div>
              <h3>Skill-First Profiles</h3>
              <p>
                Showcase your programming languages, technical
                abilities, soft skills, and projects in one profile.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-number">02</div>
              <h3>Smart Internship Matching</h3>
              <p>
                Discover internship opportunities that align with
                your skills, interests, and career goals.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-number">03</div>
              <h3>Skill Assessment</h3>
              <p>
                Evaluate your knowledge through assessments and
                identify areas where you can improve.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-number">04</div>
              <h3>Application Management</h3>
              <p>
                Apply for internships and keep track of your
                application progress from your dashboard.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-number">05</div>
              <h3>Saved Opportunities</h3>
              <p>
                Save interesting internship opportunities and
                return to them whenever you need.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-number">06</div>
              <h3>Secure Accounts</h3>
              <p>
                Access your account through secure authentication
                and protected user profiles.
              </p>
            </article>

          </div>
        </div>
      </section>

      <section className="landing-section about-section" id="about">
        <div className="landing-container about-container">

          <div className="about-logo-container">
            <img
              src="/skillsync-logo.jpg"
              alt="SkillSync logo"
              className="about-logo"
            />
          </div>

          <div className="about-content">
            <span className="section-label">ABOUT US</span>
            <h2>About SkillSync</h2>

            <p>
              SkillSync is an internship matching platform designed
              to help university students connect their skills with
              real industry opportunities.
            </p>

            <p>
              Our goal is to make the internship discovery process
              easier by focusing on what students can actually do,
              helping them build confidence and prepare for their
              future careers.
            </p>

            <Link to="/internships" className="about-button">
              Explore Internships
            </Link>
          </div>

        </div>
      </section>

      <section className="landing-cta">
        <div className="landing-container">
          <h2>Ready to Find Your Next Opportunity?</h2>

          <p>
            Build your profile, highlight your skills, and discover
            internships that match your potential.
          </p>

          <Link to="/register" className="hero-primary-button">
            Get Started
          </Link>
        </div>
      </section>

    </main>
  );
}
