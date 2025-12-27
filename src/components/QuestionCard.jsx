// src/components/QuestionCard.jsx
import React, { useMemo } from "react";
import CodeBlock from "./CodeBlock";
import OptionItem from "./OptionItem";

export default function QuestionCard({
  question,
  selectedOptionIds,
  isSubmitted,
  onToggleOption,
  onSubmit,
  progress,
  pointsForQuestion = null,
  maxPointsForQuestion = 1.0,
}) {
  const selectedSet = useMemo(() => new Set(selectedOptionIds || []), [selectedOptionIds]);

  // Attempt-Mode: kein Feedback
  const showFeedback = Boolean(isSubmitted);

  const scoreText = question?.multiSelect ? "Mehrfachauswahl möglich" : "Einfachauswahl";

  return (
    <div className="quiz-card">
      <div className="quiz-header">
        <h1 className="quiz-title">{question?.generatorKey || "Quiz"}</h1>
        <div className="quiz-meta">
          {progress?.current ?? 1} / {progress?.total ?? 20}
        </div>
      </div>

      <div className="quiz-body">
        {question?.prompt?.text && <p className="quiz-prompt-text">{question.prompt.text}</p>}

        <CodeBlock code={question?.prompt?.code} />

        {question?.prompt?.question && <div className="quiz-question">{question.prompt.question}</div>}

        <div className="quiz-options">
          {(question?.options ?? []).map((opt) => {
            const checked = selectedSet.has(opt.id);

            return (
              <OptionItem
                key={opt.id}
                option={opt}
                multiSelect={Boolean(question?.multiSelect)}
                checked={checked}
                disabled={false}          // ✅ Moodle: während Attempt editierbar
                showFeedback={showFeedback}
                isCorrect={false}
                isWrongSelected={false}
                onToggle={onToggleOption}
              />
            );
          })}
        </div>
      </div>

      <div className="quiz-footer">
        <div className="quiz-info">{scoreText}</div>

        <div className="quiz-actions">
          <button className="quiz-btn primary" onClick={onSubmit} type="button">
            Antwort abgeben
          </button>
        </div>
      </div>
    </div>
  );
}
