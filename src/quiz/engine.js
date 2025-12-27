import { shuffleArray, pickRandom } from "./utils";

/**
 * Erwartetes Question-Format (minimal):
 * {
 *   id: string,
 *   generatorKey: string,
 *   topic: string,
 *   difficulty?: "EASY"|"MEDIUM"|"HARD",
 *   multiSelect?: boolean,
 *   prompt: { text?: string, code?: { language: string, content: string[] }, question?: string },
 *   options: { id: number, text: string }[],
 *   correctOptionIds: number[],
 *   scoring?: { maxPoints?: number }
 * }
 */

export const DEFAULT_QUIZ_SIZE = 20;

export function normalizeQuestion(q) {
  const maxPoints =
    q?.scoring?.maxPoints !== undefined ? Number(q.scoring.maxPoints) : 1.0;

  return {
    ...q,
    multiSelect: q.multiSelect ?? true,
    scoring: {
      ...(q.scoring ?? {}),
      maxPoints: Number.isFinite(maxPoints) ? maxPoints : 1.0
    }
  };
}

/**
 * Mischt die Optionen einer Frage, ohne correctOptionIds zu zerstören,
 * indem wir die IDs beibehalten (wir verändern nur die Reihenfolge).
 */
export function shuffleQuestionOptions(question) {
  if (!question?.options?.length) return question;
  return {
    ...question,
    options: shuffleArray(question.options)
  };
}

/**
 * Filtert Questions nach generatorKey(s)
 */
export function filterByGeneratorKeys(allQuestions, generatorKeys = []) {
  if (!Array.isArray(allQuestions)) return [];
  if (!generatorKeys || generatorKeys.length === 0) return [...allQuestions];

  const keySet = new Set(generatorKeys);
  return allQuestions.filter((q) => keySet.has(q.generatorKey));
}

/**
 * Optional: nach Difficulty filtern
 */
export function filterByDifficulty(allQuestions, difficulties = []) {
  if (!Array.isArray(allQuestions)) return [];
  if (!difficulties || difficulties.length === 0) return [...allQuestions];

  const set = new Set(difficulties);
  return allQuestions.filter((q) => set.has(q.difficulty));
}

/**
 * Baut ein Quiz:
 * - Filter (keys/difficulty)
 * - shuffle
 * - pick 20
 * - normalize
 * - optional: options shuffle
 */
export function buildQuiz({
  allQuestions,
  size = DEFAULT_QUIZ_SIZE,
  generatorKeys = [],
  difficulties = [],
  shuffleOptions = true
}) {
  let pool = filterByGeneratorKeys(allQuestions, generatorKeys);
  pool = filterByDifficulty(pool, difficulties);

  // Normalisieren
  pool = pool.map(normalizeQuestion);

  // Wenn zu wenig Fragen vorhanden sind: so viele wie möglich nehmen
  const actualSize = Math.min(size, pool.length);

  // Fragen zufällig ziehen
  let selected = pickRandom(pool, actualSize);

  // Optional: Optionen mischen
  if (shuffleOptions) {
    selected = selected.map(shuffleQuestionOptions);
  }

  return selected;
}

/**
 * Quick Helper:
 * Nimmt dir die häufigsten Defaults ab.
 *
 * Beispiel:
 * const quizQuestions = buildTopicQuiz(allQuestions, "MEMORY_STACK_HEAP");
 */
export function buildTopicQuiz(allQuestions, generatorKey, size = DEFAULT_QUIZ_SIZE) {
  return buildQuiz({
    allQuestions,
    size,
    generatorKeys: [generatorKey],
    shuffleOptions: true
  });
}

/**
 * Optional: Topic-Mix (z.B. 5 Fragen pro generatorKey)
 * - Falls ein key zu wenige hat, wird der Rest aus den anderen Keys aufgefüllt.
 */
export function buildMixedQuiz({
  allQuestions,
  size = DEFAULT_QUIZ_SIZE,
  generatorKeyWeights = {} // { "MEMORY_STACK_HEAP": 5, "CONST_CORRECTNESS": 5, ... }
}) {
  const keys = Object.keys(generatorKeyWeights);

  // 1) Erstmal quota-basiert ziehen
  let selected = [];
  const usedIds = new Set();

  for (const key of keys) {
    const quota = generatorKeyWeights[key] ?? 0;
    if (quota <= 0) continue;

    const pool = filterByGeneratorKeys(allQuestions, [key]).map(normalizeQuestion);
    const pick = pickRandom(pool, Math.min(quota, pool.length));

    for (const q of pick) {
      if (!usedIds.has(q.id)) {
        usedIds.add(q.id);
        selected.push(q);
      }
    }
  }

  // 2) Auffüllen bis size (aus allen Keys zusammen)
  if (selected.length < size) {
    const poolAll = filterByGeneratorKeys(allQuestions, keys).map(normalizeQuestion);
    const remaining = poolAll.filter((q) => !usedIds.has(q.id));
    const fill = pickRandom(remaining, Math.min(size - selected.length, remaining.length));
    selected = selected.concat(fill);
  }

  // 3) Final shuffle + options shuffle
  selected = shuffleArray(selected).slice(0, Math.min(size, selected.length));
  selected = selected.map(shuffleQuestionOptions);

  return selected;
}
