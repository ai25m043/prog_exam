// src/components/QuizNavigation.jsx
import React, { useMemo } from "react";

export default function QuizNavigation({
  questions,
  answers,
  currentIndex,
  onGoTo,
  onFinishAttempt,
}) {
  const items = useMemo(() => {
    return (questions || []).map((q, idx) => {
      const a = answers?.[q.id];
      const selectedCount = a?.selectedOptionIds?.length ?? 0;
      const submitted = Boolean(a?.submitted);

      let status = "NOT_ANSWERED";
      if (!submitted && selectedCount > 0) status = "NOT_SAVED";
      if (submitted) status = "SAVED";

      const title =
        status === "SAVED"
          ? `Frage ${idx + 1}: Antwort gespeichert`
          : status === "NOT_SAVED"
          ? `Frage ${idx + 1}: Antwort nicht gespeichert`
          : `Frage ${idx + 1}: Noch nicht beantwortet`;

      return { id: q.id, idx, status, title };
    });
  }, [questions, answers]);

  return (
    <aside className="quiz-nav-card" aria-label="Quiz navigation">
      <div className="quiz-nav-title">Quiz navigation</div>

      <div className="quiz-nav-grid" role="navigation">
        {items.map((it) => {
          const cls = ["quiz-nav-item"];
          if (it.idx === currentIndex) cls.push("is-current");
          if (it.status === "SAVED") cls.push("is-saved");
          if (it.status === "NOT_SAVED") cls.push("is-not-saved");
          if (it.status === "NOT_ANSWERED") cls.push("is-empty");

          return (
            <button
              key={it.id}
              className={cls.join(" ")}
              type="button"
              onClick={() => onGoTo(it.idx)}
              title={it.title}
              aria-current={it.idx === currentIndex ? "page" : undefined}
            >
              {it.idx + 1}
            </button>
          );
        })}
      </div>

      <button className="quiz-nav-finish" type="button" onClick={onFinishAttempt}>
        Versuch abschließen …
      </button>

      <div className="quiz-nav-legend" aria-label="Legende">
        <div className="quiz-nav-legend-item">
          <span className="quiz-nav-legend-dot is-empty" /> Noch nicht beantwortet
        </div>
        <div className="quiz-nav-legend-item">
          <span className="quiz-nav-legend-dot is-not-saved" /> Antwort noch nicht gespeichert
        </div>
        <div className="quiz-nav-legend-item">
          <span className="quiz-nav-legend-dot is-saved" /> Antwort gespeichert
        </div>
      </div>
    </aside>
  );
}
