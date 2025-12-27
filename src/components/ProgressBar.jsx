import React from "react";

/**
 * Props:
 * - current: number (1-based) OR 0 if not started
 * - total: number
 */
export default function ProgressBar({ current, total }) {
  const safeTotal = Math.max(1, Number(total) || 1);

  // erlaubt auch 0 (z.B. loading), clamp dann auf 1..total für Anzeige
  const rawCurrent = Number(current) || 1;
  const safeCurrent = Math.min(Math.max(1, rawCurrent), safeTotal);

  const percent = Math.round((safeCurrent / safeTotal) * 100);

  return (
    <div className="quiz-progress" aria-label="Fortschritt">
      <div
        className="quiz-progress-top"
        style={{ display: "flex", justifyContent: "space-between", gap: 12 }}
      >
        <span className="quiz-progress-text">
          Frage {safeCurrent} von {safeTotal}
        </span>
        <span className="quiz-progress-text">{percent}%</span>
      </div>

      <div
        className="quiz-progress-track"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={safeTotal}
        aria-valuenow={safeCurrent}
      >
        <div className="quiz-progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
