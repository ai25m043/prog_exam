import React from "react";

/**
 * Moodle-like Option Item (clickable row)
 *
 * Props:
 * - option: { id: number, text: string }
 * - multiSelect: boolean
 * - checked: boolean
 * - disabled?: boolean
 * - showFeedback?: boolean   (nach Submit)
 * - isCorrect?: boolean      (option.id ist in correctOptionIds)
 * - isWrongSelected?: boolean (selected aber nicht korrekt)
 * - onToggle: (optionId: number) => void
 */
export default function OptionItem({
  option,
  multiSelect,
  checked,
  disabled = false,
  showFeedback = false,
  isCorrect = false,
  isWrongSelected = false,
  onToggle
}) {
  const inputType = multiSelect ? "checkbox" : "radio";

  const classNames = ["quiz-option"];
  if (checked) classNames.push("is-selected");

  if (showFeedback) {
    // Moodle-like: korrekt grün markieren, falsche Auswahl rot markieren
    if (isCorrect) classNames.push("is-correct");
    if (isWrongSelected) classNames.push("is-wrong");
  }

  const handleChange = () => {
    if (disabled) return;
    onToggle(option.id);
  };

  return (
    <label className={classNames.join(" ")}>
      <input
        type={inputType}
        checked={checked}
        disabled={disabled}
        onChange={handleChange}
        name={multiSelect ? undefined : "mcq-single"}
      />
      <span className="quiz-option-text">{option.text}</span>

      {showFeedback && isCorrect && (
        <span className="quiz-badge correct">Richtig</span>
      )}

      {showFeedback && isWrongSelected && (
        <span className="quiz-badge wrong">Falsch</span>
      )}
    </label>
  );
}
