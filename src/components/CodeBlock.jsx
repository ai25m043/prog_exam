import React from "react";

/**
 * Moodle-like CodeBlock with:
 * - optional language badge
 * - line numbers
 * - calm, neutral styling (driven by quiz.css)
 *
 * Props:
 * code: {
 *   language?: string,
 *   content: string[]
 * }
 */
export default function CodeBlock({ code }) {
  if (!code || !Array.isArray(code.content) || code.content.length === 0) {
    return null;
  }

  const language = code.language ? String(code.language).toUpperCase() : null;

  return (
    <div className="quiz-code-wrapper" aria-label="Codeblock">
      {language && <div className="quiz-code-lang">{language}</div>}

      <pre className="quiz-code" role="region" aria-label="Code">
        {code.content.map((line, idx) => (
          <div key={idx} className="quiz-code-line">
            <span className="quiz-code-line-number">{idx + 1}</span>
            <span className="quiz-code-line-content">{line === "" ? " " : line}</span>
          </div>
        ))}
      </pre>
    </div>
  );
}
