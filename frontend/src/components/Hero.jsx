import { Link } from "react-router-dom";
import heroImage from "../assets/hero-image-skill.png";
import "./Hero.css";

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-container">
        <div className="hero-content">
          <h1>
            Your Skills. Your Future.
            <span>Our Match.</span>
          </h1>

          <p className="hero-description">
            Take skill assessments, build your
            profile and get personalized internship
            recommendations that fit your skills
            and goals.
          </p>

          <div className="hero-actions">
            <Link
              to="/internships"
              className="hero-primary-button"
            >
              Explore Internships
              <span className="button-arrow">
                →
              </span>
            </Link>

            <Link
              to="/features"
              className="hero-secondary-button"
            >
              Learn More
            </Link>
          </div>

          <div className="hero-benefits">
            <span>25-minute skill assessment</span>

            <span>
              Personalized internship matching
            </span>
          </div>

          <div className="hero-partnership">
            <span className="partnership-tag">
              SKILLSYNC
            </span>

            <span>
              BUILT FOR UNIVERSITY STUDENTS
            </span>
          </div>
        </div>

        <div className="hero-visual">
          <img
            src={heroImage}
            alt="SkillSync student career illustration"
            className="hero-main-image"
          />
        </div>
      </div>
    </section>
  );
}