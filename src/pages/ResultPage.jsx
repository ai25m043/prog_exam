// src/pages/ResultPage.jsx
import React from "react";

import ResultCard from "../components/ResultCard";
import ReviewList from "../components/ReviewList";

/**
 * Optional separate Result page.
 *
 * Props:
 * - totalPoints: number
 * - maxTotalPoints: number
 * - onRestart: () => void
 */
export default function ResultPage({ totalPoints, maxTotalPoints, onRestart }) {
  return (
    <div className="quiz">
      <div className="quiz-card">
        <div className="quiz-header">
          <h1 className="quiz-title">Ergebnis</h1>
          <div className="quiz-meta">Quiz abgeschlossen</div>
        </div>

        <div className="quiz-body">
          <ResultCard
            totalPoints={totalPoints}
            maxTotalPoints={maxTotalPoints}
            onRestart={onRestart}
          />
          <div style={{ height: 14 }} />

          <ReviewList questions={state.questions} answers={state.answers} />
        </div>
      </div>
    </div>
  );
}
