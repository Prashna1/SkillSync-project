
import React from "react";
import "./Hero.css";

export default function Hero() {
  return (
    <section className="hero" id="home">

      {/* Left Content */}
      <div className="hero-content">

        <div className="hero-badge">
          ✦ AI-Powered Career Matching for Students
        </div>

        <h1>
          Your Skills. Your Future.
          <span>Our Match.</span>
        </h1>

        <p className="hero-description">
          Take skill assessments, build your profile and get
          personalized internship recommendations that fit
          your skills and goals.
        </p>

        <div className="hero-buttons">

          {/* Navigate to Registration Page */}
          <a href="/register" className="primary-btn">
            Get Started →
          </a>

          <a href="#features" className="secondary-btn">
            ◉ Learn More
          </a>

        </div>

        <div className="hero-benefits">
          <span>◷ 5-minute smart skill quiz</span>
          <span>✧ Free for university students</span>
        </div>

        <div className="campus-info">
          <strong>SKILLSYNC <span>+45</span></strong>
          <small>ACTIVE CAMPUS PARTNERSHIPS</small>
        </div>

      </div>

      {/* Right Illustration */}
      <div className="hero-visual">

        <div className="match-card">
          <div className="match-circle">98%</div>

          <div>
            <strong>98% Match Rate</strong>
            <small>Algorithmic Precision</small>
          </div>
        </div>

        <div className="illustration">

          <div className="illustration-bg"></div>

          <div className="laptop">

            <div className="laptop-screen">

              <div className="screen-header">
                SkillSync Dashboard
              </div>

              <div className="screen-content">

                <div className="screen-sidebar">
                  <i></i>
                  <i></i>
                  <i></i>
                  <i></i>
                </div>

                <div className="screen-main">
                  <h4>Welcome Back!</h4>
                  <div className="screen-box"></div>
                  <div className="screen-box small"></div>
                  <div className="screen-chart">↗</div>
                </div>

              </div>

            </div>

            <div className="laptop-base"></div>

          </div>

          <div className="plant">🪴</div>
          <div className="graduation">🎓</div>
          <div className="floating-icon">📊</div>

        </div>

        <div className="toptech-card">

          <div className="toptech-icon">✦</div>

          <div>
            <strong>Top Tech & Design</strong>
            <small>Tier-1 Summer Cohorts</small>
          </div>

        </div>

      </div>

    </section>
  );
}
