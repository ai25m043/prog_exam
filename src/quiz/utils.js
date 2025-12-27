/**
 * Shuffle ein Array (Fisher-Yates)
 * verändert das Original NICHT
 */
export function shuffleArray(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

/**
 * Wählt zufällig n Elemente aus einem Array
 */
export function pickRandom(array, n) {
  return shuffleArray(array).slice(0, n);
}

/**
 * Prüft, ob zwei Arrays dieselben Elemente enthalten
 * Reihenfolge egal
 */
export function sameElements(a = [], b = []) {
  if (a.length !== b.length) return false;

  const setA = new Set(a);
  const setB = new Set(b);

  if (setA.size !== setB.size) return false;

  for (const v of setA) {
    if (!setB.has(v)) return false;
  }

  return true;
}

/**
 * Berechnet Teilpunkte für Multi-Select Fragen
 *
 * Regeln:
 * - falsche Option gewählt → 0 Punkte
 * - alle richtigen gewählt → maxPoints
 * - nur richtige, aber nicht alle → anteilige Punkte
 */
export function calculateScore({
  selectedOptionIds = [],
  correctOptionIds = [],
  maxPoints = 1.0
}) {
  const selected = new Set(selectedOptionIds);
  const correct = new Set(correctOptionIds);

  // falsche Antwort gewählt?
  for (const id of selected) {
    if (!correct.has(id)) {
      return 0;
    }
  }

  // keine richtige gewählt
  if (selected.size === 0) {
    return 0;
  }

  // alle richtig
  if (sameElements([...selected], [...correct])) {
    return maxPoints;
  }

  // Teilpunkte
  const ratio = selected.size / correct.size;
  return Number((maxPoints * ratio).toFixed(2));
}

/**
 * Formatiert Prozentanzeige
 */
export function toPercent(value) {
  return `${Math.round(value * 100)}%`;
}

/**
 * Clamp für Werte (z.B. Score)
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Debug-Helfer (optional)
 */
export function logQuestion(question) {
  console.group(`Question ${question.id}`);
  console.log("Topic:", question.generatorKey);
  console.log("Correct:", question.correctOptionIds);
  console.groupEnd();
}
