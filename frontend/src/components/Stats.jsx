import "./Stats.css";

export default function Stats() {
  return (
    <section
      className="stats-section"
      aria-label="SkillSync assessment information"
    >
      <div className="stats-container">

        <div className="stat-item">
          <div className="stat-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="5" y="4" width="14" height="17" rx="2" />
              <rect x="9" y="2" width="6" height="4" rx="1" />
              <path d="M9 11h6M9 15h6M9 18h4" />
            </svg>
          </div>

          <div>
            <h2>20</h2>
            <p>Assessment Questions</p>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </div>

          <div>
            <h2>25 min</h2>
            <p>Assessment Duration</p>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-icon purple">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m12 3 9 5-9 5-9-5 9-5Z" />
              <path d="m3 12 9 5 9-5" />
              <path d="m3 16 9 5 9-5" />
            </svg>
          </div>

          <div>
            <h2>5</h2>
            <p>Technical Categories</p>
          </div>
        </div>

      </div>
    </section>
  );
}