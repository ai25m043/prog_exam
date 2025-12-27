// src/pages/QuizPage.jsx
import React, { useEffect, useMemo, useReducer, useState } from "react";

import QuestionCard from "../components/QuestionCard";
import ResultCard from "../components/ResultCard";
import ProgressBar from "../components/ProgressBar";
import QuizNavigation from "../components/QuizNavigation";
import AttemptSummary from "../components/AttemptSummary";

import { buildTopicQuiz } from "../quiz/engine";
import {
  createInitialQuizState,
  quizReducer,
  QUIZ_ACTIONS,
  QUIZ_STATUS,
  selectCurrentQuestion,
  selectProgress,
  selectSelectedOptionIds,
} from "../quiz/quizState";

import generatorKeys from "../data/generatorKeys.json";
import topics from "../data/topics.json";
import questionTypes from "../data/questionTypes.json";
import allQuestions from "../data/questions.json";
import ReviewList from "../components/ReviewList";

export default function QuizPage() {
  const [state, dispatch] = useReducer(
    quizReducer,
    undefined,
    createInitialQuizState
  );

  // Moodle-like: Attempt view vs Summary view
  const [view, setView] = useState("ATTEMPT"); // "ATTEMPT" | "SUMMARY"

  const [selectedGeneratorKey, setSelectedGeneratorKey] = useState(
    generatorKeys.includes("MEMORY_STACK_HEAP")
      ? "MEMORY_STACK_HEAP"
      : generatorKeys[0]
  );

  const filteredQuestions = useMemo(() => {
    return (allQuestions || []).filter(
      (q) => q.generatorKey === selectedGeneratorKey
    );
  }, [selectedGeneratorKey]);

  useEffect(() => {
    const quizQuestions = buildTopicQuiz(
      filteredQuestions,
      selectedGeneratorKey,
      20
    );

    setView("ATTEMPT");
    dispatch({ type: QUIZ_ACTIONS.RESET });
    dispatch({
      type: QUIZ_ACTIONS.START,
      payload: { questions: quizQuestions },
    });
  }, [filteredQuestions, selectedGeneratorKey]);

  const question = selectCurrentQuestion(state);
  const progress = selectProgress(state);
  const selectedOptionIds = selectSelectedOptionIds(state);

  const notEnough = filteredQuestions.length < 20;

  const onToggleOption = (optionId) => {
    dispatch({ type: QUIZ_ACTIONS.TOGGLE_OPTION, payload: { optionId } });
  };

  const onSubmitAnswer = () => {
    // ✅ Moodle: Answer saved (no grading), then go next
    dispatch({ type: QUIZ_ACTIONS.SUBMIT_CURRENT });

    // Wenn letzte Frage → Summary anzeigen statt "ins Leere" zu klicken
    if (state.currentIndex >= state.questions.length - 1) {
      setView("SUMMARY");
      return;
    }

    dispatch({ type: QUIZ_ACTIONS.NEXT });
  };

  const onGoTo = (index) => {
    setView("ATTEMPT");
    dispatch({ type: QUIZ_ACTIONS.GO_TO, payload: { index } });
  };

  const onFinishAttempt = () => {
    dispatch({ type: QUIZ_ACTIONS.FINISH });
  };

  const onRestart = () => {
    const quizQuestions = buildTopicQuiz(
      filteredQuestions,
      selectedGeneratorKey,
      20
    );
    setView("ATTEMPT");
    dispatch({ type: QUIZ_ACTIONS.RESET });
    dispatch({
      type: QUIZ_ACTIONS.START,
      payload: { questions: quizQuestions },
    });
  };

  // FINISHED -> Result
  if (state.status === QUIZ_STATUS.FINISHED) {
    return (
      <div className="quiz">
        <div className="quiz-card">
          <div className="quiz-header">
            <h1 className="quiz-title">Quiz abgeschlossen</h1>
            <div className="quiz-meta">
              {progress.total} / {progress.total}
            </div>
          </div>

          <div className="quiz-body">
            <div style={{ marginBottom: 12 }}>
              <TopicPicker
                value={selectedGeneratorKey}
                setValue={setSelectedGeneratorKey}
                generatorKeys={generatorKeys}
                topics={topics}
                questionTypes={questionTypes}
                availableCount={filteredQuestions.length}
              />
            </div>

            <ResultCard
              totalPoints={state.totalPoints}
              maxTotalPoints={state.maxTotalPoints}
              onRestart={onRestart}
            />
            <div style={{ height: 14 }} />

            <ReviewList questions={state.questions} answers={state.answers} />
          </div>
        </div>
      </div>
    );
  }

  // Loading / Not enough questions
  if (!question) {
    return (
      <div className="quiz">
        <div className="quiz-card">
          <div className="quiz-header">
            <h1 className="quiz-title">C++ Quiz</h1>
            <div className="quiz-meta">Setup</div>
          </div>

          <div className="quiz-body">
            <TopicPicker
              value={selectedGeneratorKey}
              setValue={setSelectedGeneratorKey}
              generatorKeys={generatorKeys}
              topics={topics}
              questionTypes={questionTypes}
              availableCount={filteredQuestions.length}
            />

            <div style={{ marginTop: 14 }}>
              {notEnough ? (
                <p className="quiz-prompt-text">
                  Für <strong>{selectedGeneratorKey}</strong> gibt es aktuell
                  nur <strong>{filteredQuestions.length}</strong> Fragen. Du
                  brauchst <strong>mindestens 20</strong>, damit ein Quiz
                  starten kann.
                </p>
              ) : (
                <p className="quiz-prompt-text">Quiz wird geladen…</p>
              )}
            </div>
          </div>

          <div className="quiz-footer">
            <div className="quiz-info">
              GeneratorKey: <strong>{selectedGeneratorKey}</strong>
            </div>
            <div className="quiz-actions">
              <button
                className="quiz-btn primary"
                onClick={onRestart}
                type="button"
                disabled={notEnough}
              >
                Starten
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Attempt layout: main + sidebar (Moodle-like)
  return (
    <div className="quiz quiz-layout">
      <div className="quiz-main">
        <div style={{ marginBottom: 12 }}>
          <TopicPicker
            value={selectedGeneratorKey}
            setValue={setSelectedGeneratorKey}
            generatorKeys={generatorKeys}
            topics={topics}
            questionTypes={questionTypes}
            availableCount={filteredQuestions.length}
            compact
          />
        </div>

        <ProgressBar current={progress.current} total={progress.total} />

        <div style={{ height: 12 }} />

        {view === "SUMMARY" ? (
          <AttemptSummary
            questions={state.questions}
            answers={state.answers}
            onGoTo={onGoTo}
            onSubmitAllAndFinish={onFinishAttempt}
            onReturnToAttempt={() => setView("ATTEMPT")}
          />
        ) : (
          <QuestionCard
            question={question}
            selectedOptionIds={selectedOptionIds}
            // ✅ Attempt-Mode: NIE Feedback
            isSubmitted={false}
            onToggleOption={onToggleOption}
            // ✅ Jetzt macht der Button wirklich was:
            onSubmit={onSubmitAnswer}
            onNext={() => dispatch({ type: QUIZ_ACTIONS.NEXT })}
            progress={progress}
            pointsForQuestion={null}
            maxPointsForQuestion={
              question?.scoring?.maxPoints !== undefined
                ? question.scoring.maxPoints
                : 1.0
            }
          />
        )}
      </div>

      <div className="quiz-sidebar">
        <QuizNavigation
          questions={state.questions}
          answers={state.answers}
          currentIndex={state.currentIndex}
          onGoTo={onGoTo}
          onFinishAttempt={() => setView("SUMMARY")}
        />
      </div>
    </div>
  );
}

function TopicPicker({
  value,
  setValue,
  generatorKeys,
  topics,
  questionTypes,
  availableCount,
  compact = false,
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: compact ? "center" : "flex-start",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ fontSize: 13, color: "#6b7280" }}>
          GeneratorKey auswählen
        </div>

        <select
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="quiz-btn"
          style={{ minWidth: 260 }}
        >
          {(generatorKeys || []).map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>

        {!compact && (
          <div style={{ fontSize: 12, color: "#6b7280" }}>
            Verfügbare Fragen: <strong>{availableCount}</strong> (für dieses
            Key)
          </div>
        )}
      </div>

      {!compact && (
        <div style={{ fontSize: 12, color: "#6b7280", maxWidth: 420 }}>
          <div>
            <strong>Topics</strong>: {(topics || []).join(", ")}
          </div>
          <div style={{ marginTop: 6 }}>
            <strong>QuestionTypes</strong>: {(questionTypes || []).join(", ")}
          </div>
        </div>
      )}
    </div>
  );
}
