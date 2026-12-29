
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
            Take skill assessments, build your profile and get
            personalized internship recommendations that fit
            your skills and goals.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="hero-primary-button">
              Get Started <span className="button-arrow">→</span>
            </Link>

            <a href="#features" className="hero-secondary-button">
              <span className="play-icon">▷</span>
              Learn More
            </a>
          </div>

          <div className="hero-benefits">
            <span>5-minute smart skill quiz</span>
            <span>Free for university students</span>
          </div>

          <div className="hero-partnership">
            <span className="partnership-tag">SKILLSYNC +45</span>
            <span>ACTIVE CAMPUS PARTNERSHIPS</span>
          </div>
        </div>

        <div className="hero-visual">
          <img
            src={heroImage}
            alt="SkillSync student career and internship illustration"
            className="hero-main-image"
          />
        </div>

      </div>
    </section>
  );
}
