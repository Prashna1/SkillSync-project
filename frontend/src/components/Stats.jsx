
import "./Stats.css";

export default function Stats() {
  return (
    <section className="stats-section">
      <div className="stats-container">

        <div className="stat-item">
          <div className="stat-icon">♟</div>
          <div>
            <h2>10K+</h2>
            <p>Validated Students</p>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-icon">▣</div>
          <div>
            <h2>500+</h2>
            <p>Internship Opportunities</p>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-icon purple">✿</div>
          <div>
            <h2>95%</h2>
            <p>Match Accuracy</p>
          </div>
        </div>

      </div>
    </section>
  );
}
