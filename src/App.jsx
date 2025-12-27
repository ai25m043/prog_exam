
// src/App.jsx
import React, { useMemo, useReducer } from "react";

import QuizPage from "./pages/QuizPage";
import ResultPage from "./pages/ResultPage";

import {
  createInitialQuizState,
  quizReducer,
  QUIZ_ACTIONS,
  QUIZ_STATUS
} from "./quiz/quizState";

export default function App() {
  const [state, dispatch] = useReducer(quizReducer, undefined, createInitialQuizState);

  // We keep routing super simple: just switch by quiz status.
  const isFinished = state.status === QUIZ_STATUS.FINISHED;

  const onRestart = () => {
    dispatch({ type: QUIZ_ACTIONS.RESET });
  };

  // Provide props for ResultPage (if you want to use it),
  // but QuizPage already shows ResultCard when finished.
  const resultProps = useMemo(
    () => ({
      totalPoints: state.totalPoints,
      maxTotalPoints: state.maxTotalPoints,
      onRestart
    }),
    [state.totalPoints, state.maxTotalPoints]
  );

  return (
    <>
      {/* Option A: Let QuizPage handle finished state internally (recommended) */}
      <QuizPage />

      {/* Option B: If you want a separate result page, comment out QuizPage's finished UI
          and use this instead:
          {isFinished ? <ResultPage {...resultProps} /> : <QuizPage />}
      */}
    </>
  );
}
