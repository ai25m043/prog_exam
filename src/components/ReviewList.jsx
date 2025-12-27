// src/components/ReviewList.jsx
import React, { useMemo, useState } from "react";
import CodeBlock from "./CodeBlock";

export default function ReviewList({ questions, answers }) {
  const [openIndex, setOpenIndex] = useState(0);

  const safeQuestions = Array.isArray(questions) ? questions : [];

  const current = safeQuestions[openIndex];

  const computed = useMemo(() => {
    return safeQuestions.map((q, idx) => {
      const a = answers?.[q.id];
      const selected = new Set(a?.selectedOptionIds ?? []);
      const correct = new Set(q.correctOptionIds ?? []);

      let correctPicked = 0;
      let wrongPicked = 0;

      for (const id of selected) {
        if (correct.has(id)) correctPicked++;
        else wrongPicked++;
      }

      return {
        idx,
        selected,
        correct,
        points: a?.points ?? null,
        correctPicked,
        wrongPicked,
      };
    });
  }, [safeQuestions, answers]);

  if (!safeQuestions.length) return null;

  const meta = computed[openIndex];
  const selectedSet = meta.selected;
  const correctSet = meta.correct;

  return (
    <div className="quiz-review">
      <div className="quiz-review-header">
        <h3 className="quiz-review-title">Review</h3>

        <div className="quiz-review-nav">
          {safeQuestions.map((q, idx) => {
            const m = computed[idx];
            const cls = ["quiz-review-pill"];

            // simple status coloring like Moodle:
            // green if no wrong picks and at least one correct pick; yellow if answered; gray if empty
            const hasAny = (answers?.[q.id]?.selectedOptionIds?.length ?? 0) > 0;
            const hasWrong = m.wrongPicked > 0;

            if (!hasAny) cls.push("is-empty");
            else if (hasWrong) cls.push("is-wrong");
            else cls.push("is-correct");

            if (idx === openIndex) cls.push("is-active");

            return (
              <button
                key={q.id}
                type="button"
                className={cls.join(" ")}
                onClick={() => setOpenIndex(idx)}
                title={`Frage ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="quiz-review-card">
        <div className="quiz-review-card-head">
          <div className="quiz-review-qtitle">Frage {openIndex + 1}</div>

          {typeof meta.points === "number" && (
            <div className="quiz-review-points">
              Punkte: <strong>{meta.points.toFixed(2)}</strong>
            </div>
          )}
        </div>

        <div className="quiz-review-body">
          {current?.prompt?.text && (
            <p className="quiz-prompt-text">{current.prompt.text}</p>
          )}

          <CodeBlock code={current?.prompt?.code} />

          {current?.prompt?.question && (
            <div className="quiz-question">{current.prompt.question}</div>
          )}

          <div className="quiz-options">
            {(current?.options ?? []).map((opt) => {
              const isSelected = selectedSet.has(opt.id);
              const isCorrect = correctSet.has(opt.id);

              // Moodle-like:
              // - correct options -> green
              // - wrong selected -> red
              // - selected correct -> green as well
              const cls = ["quiz-option", "is-review"];
              if (isCorrect) cls.push("is-correct");
              if (isSelected && !isCorrect) cls.push("is-wrong");
              if (isSelected && isCorrect) cls.push("is-selected-correct");

              return (
                <div key={opt.id} className={cls.join(" ")}>
                  <div className="quiz-review-marker">
                    {isCorrect ? "✓" : isSelected ? "✕" : ""}
                  </div>

                  <div className="quiz-option-text">{opt.text}</div>

                  <div className="quiz-review-tags">
                    {isCorrect && <span className="quiz-badge correct">Richtig</span>}
                    {isSelected && !isCorrect && (
                      <span className="quiz-badge wrong">Deine Wahl</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="quiz-review-legend">
            <span className="quiz-legend-item">
              <span className="quiz-legend-box ok" /> richtige Antwort
            </span>
            <span className="quiz-legend-item">
              <span className="quiz-legend-box bad" /> falsche Auswahl
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
