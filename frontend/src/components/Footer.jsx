import { Link } from "react-router-dom";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>SkillSync — Skill-Based Internship Matching Platform</p>
        <div className="footer-links">
          <Link to="/terms">Terms &amp; Conditions</Link>
          <span>&copy; {year} SkillSync</span>
        </div>
      </div>
    </footer>
  );
}
