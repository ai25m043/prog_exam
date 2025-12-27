// src/quiz/quizState.js
import { calculateScore } from "./utils";

export const QUIZ_STATUS = {
  IDLE: "IDLE",
  IN_PROGRESS: "IN_PROGRESS",
  FINISHED: "FINISHED",
};

export const QUIZ_ACTIONS = {
  START: "START",
  TOGGLE_OPTION: "TOGGLE_OPTION",
  SUBMIT_CURRENT: "SUBMIT_CURRENT", // "Answer saved" (no grading)
  NEXT: "NEXT",
  GO_TO: "GO_TO",
  FINISH: "FINISH", // submit all and finish (grade everything)
  RESET: "RESET",
};

export function createInitialQuizState() {
  return {
    questions: [],
    currentIndex: 0,
    // answers[qid] = { selectedOptionIds: number[], submitted: boolean, points: number|null }
    answers: {},
    totalPoints: 0,
    maxTotalPoints: 0,
    status: QUIZ_STATUS.IDLE,
  };
}

function getCurrentQuestion(state) {
  return state.questions[state.currentIndex] || null;
}

function ensureAnswer(state, questionId) {
  const prev = state.answers[questionId];
  if (prev) return prev;
  return { selectedOptionIds: [], submitted: false, points: null };
}

function setSelectedForQuestion(state, questionId, selectedOptionIds) {
  const prev = ensureAnswer(state, questionId);

  return {
    ...state,
    answers: {
      ...state.answers,
      [questionId]: {
        ...prev,
        selectedOptionIds,
        // IMPORTANT: don't set points here
      },
    },
  };
}

function markSubmitted(state, questionId) {
  const prev = ensureAnswer(state, questionId);

  return {
    ...state,
    answers: {
      ...state.answers,
      [questionId]: {
        ...prev,
        submitted: true,
      },
    },
  };
}

function finalizeScores(state) {
  const answersNext = { ...state.answers };
  let totalPoints = 0;

  for (const q of state.questions) {
    const prev = ensureAnswer(state, q.id);
    const selectedOptionIds = prev.selectedOptionIds ?? [];
    const correctOptionIds = q.correctOptionIds ?? [];
    const maxPoints =
      q?.scoring?.maxPoints !== undefined ? Number(q.scoring.maxPoints) : 1.0;

    const points = calculateScore({
      selectedOptionIds,
      correctOptionIds,
      maxPoints,
    });

    answersNext[q.id] = {
      ...prev,
      submitted: true, // Moodle-like: everything becomes saved on finish
      points,
    };

    totalPoints += points || 0;
  }

  return {
    answersNext,
    totalPoints: Number(totalPoints.toFixed(2)),
  };
}

export function quizReducer(state, action) {
  switch (action.type) {
    case QUIZ_ACTIONS.START: {
      const { questions } = action.payload || {};

      const maxTotalPoints = (questions || []).reduce((sum, q) => {
        const maxPoints =
          q?.scoring?.maxPoints !== undefined ? Number(q.scoring.maxPoints) : 1.0;
        return sum + (Number.isFinite(maxPoints) ? maxPoints : 1.0);
      }, 0);

      return {
        questions: questions || [],
        currentIndex: 0,
        answers: {},
        totalPoints: 0,
        maxTotalPoints: Number(maxTotalPoints.toFixed(2)),
        status: QUIZ_STATUS.IN_PROGRESS,
      };
    }

    case QUIZ_ACTIONS.TOGGLE_OPTION: {
      if (state.status !== QUIZ_STATUS.IN_PROGRESS) return state;

      const q = getCurrentQuestion(state);
      if (!q) return state;

      const { optionId } = action.payload || {};
      if (typeof optionId !== "number") return state;

      const prev = ensureAnswer(state, q.id);
      const selected = new Set(prev.selectedOptionIds ?? []);

      if (q.multiSelect === false) {
        // single choice: exactly one
        return setSelectedForQuestion(state, q.id, [optionId]);
      }

      // multi choice toggle
      if (selected.has(optionId)) selected.delete(optionId);
      else selected.add(optionId);

      return setSelectedForQuestion(state, q.id, [...selected]);
    }

    case QUIZ_ACTIONS.SUBMIT_CURRENT: {
      // Moodle-style: just "Answer saved" – no grading
      if (state.status !== QUIZ_STATUS.IN_PROGRESS) return state;

      const q = getCurrentQuestion(state);
      if (!q) return state;

      return markSubmitted(state, q.id);
    }

    case QUIZ_ACTIONS.NEXT: {
      if (state.status !== QUIZ_STATUS.IN_PROGRESS) return state;

      const nextIndex = state.currentIndex + 1;

      // don’t auto-finish here — moodle goes to summary/finish explicitly
      if (nextIndex >= state.questions.length) {
        return state; // stay; UI can switch to SUMMARY
      }

      return { ...state, currentIndex: nextIndex };
    }

    case QUIZ_ACTIONS.GO_TO: {
      if (state.status !== QUIZ_STATUS.IN_PROGRESS) return state;

      const idx = Number(action.payload?.index);
      if (!Number.isFinite(idx)) return state;

      const clamped = Math.max(0, Math.min(idx, state.questions.length - 1));
      return { ...state, currentIndex: clamped };
    }

    case QUIZ_ACTIONS.FINISH: {
      if (state.status !== QUIZ_STATUS.IN_PROGRESS) return state;

      const { answersNext, totalPoints } = finalizeScores(state);

      return {
        ...state,
        answers: answersNext,
        totalPoints,
        status: QUIZ_STATUS.FINISHED,
      };
    }

    case QUIZ_ACTIONS.RESET: {
      return createInitialQuizState();
    }

    default:
      return state;
  }
}

/**
 * Selectors
 */
export function selectCurrentQuestion(state) {
  return getCurrentQuestion(state);
}

export function selectProgress(state) {
  const total = state.questions.length || 0;
  const current = total === 0 ? 0 : Math.min(state.currentIndex + 1, total);
  return { current, total };
}

export function selectSelectedOptionIds(state) {
  const q = getCurrentQuestion(state);
  if (!q) return [];
  return state.answers[q.id]?.selectedOptionIds ?? [];
}
