// src/components/AttemptSummary.jsx
import React, { useMemo } from "react";

export default function AttemptSummary({
  questions,
  answers,
  onGoTo,
  onSubmitAllAndFinish,
  onReturnToAttempt,
}) {
  const rows = useMemo(() => {
    return (questions || []).map((q, idx) => {
      const a = answers?.[q.id];
      const saved = Boolean(a?.submitted);
      const selectedCount = a?.selectedOptionIds?.length ?? 0;

      let status = "Not yet answered";
      if (saved) status = "Answer saved";
      else if (selectedCount > 0) status = "Answer not saved";

      return { idx, status };
    });
  }, [questions, answers]);

  return (
    <div className="quiz-card">
      <div className="quiz-header">
        <h1 className="quiz-title">Zusammenfassung</h1>
        <div className="quiz-meta"> </div>
      </div>

      <div className="quiz-body">
        <table className="quiz-summary-table">
          <thead>
            <tr>
              <th>Fragen</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.idx}>
                <td>
                  <button className="quiz-linklike" type="button" onClick={() => onGoTo(r.idx)}>
                    {r.idx + 1}
                  </button>
                </td>
                <td>{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="quiz-summary-actions">
          <button className="quiz-btn" type="button" onClick={onReturnToAttempt}>
            Zurück zum Versuch
          </button>

          <button className="quiz-btn primary" type="button" onClick={onSubmitAllAndFinish}>
            Alle abschließen
          </button>
        </div>
      </div>
    </div>
  );
}
