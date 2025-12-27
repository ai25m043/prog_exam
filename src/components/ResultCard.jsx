import React from "react";

/**
 * Moodle-like Result Card
 *
 * Props:
 * - totalPoints: number
 * - maxTotalPoints: number
 * - onRestart: () => void
 */
export default function ResultCard({ totalPoints, maxTotalPoints, onRestart }) {
  const safeMax = Number(maxTotalPoints) || 0;
  const safeTotal = Number(totalPoints) || 0;

  const percent = safeMax > 0 ? Math.round((safeTotal / safeMax) * 100) : 0;

  let gradeText = "Gut";
  if (percent >= 90) gradeText = "Sehr gut";
  else if (percent >= 75) gradeText = "Gut";
  else if (percent >= 60) gradeText = "Befriedigend";
  else if (percent >= 50) gradeText = "Genügend";
  else gradeText = "Nicht genügend";

  return (
    <div className="quiz-result">
      <h2>Ergebnis</h2>
      <p>
        Punkte: <strong>{safeTotal.toFixed(2)}</strong> /{" "}
        <strong>{safeMax.toFixed(2)}</strong>
      </p>
      <p>
        Trefferquote: <strong>{percent}%</strong> ({gradeText})
      </p>

      <div style={{ marginTop: 12 }}>
        <button className="quiz-btn primary" onClick={onRestart} type="button">
          Quiz neu starten
        </button>
      </div>
    </div>
  );
}
