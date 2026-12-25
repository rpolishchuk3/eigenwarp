// Compares typed answers with a practice problem.
//
// Every answer has an exact value. A rounded decimal also counts when it has
// at least three decimals and rounds correctly, such as 0.667 for 2/3.

import { isEqual } from "../math/rows.js";

const MIN_DECIMALS = 3;

export const PRECISION_RULE =
  "Fractions such as -3/2 and decimals both work. Round long decimals to at least " + MIN_DECIMALS + " places, such as 0.667.";

// The exact answers of all problems are fractions with a bottom up to this.
// Two such fractions are farther apart than the rounding of three decimals,
// so a rounded decimal always belongs to only one of them.
const LARGEST_BOTTOM = 25;

// Answers this close to the solution get a hint about rounding, relative to
// their size.
const NEAR_MISS = 0.01;

function countDecimals(text) {
  const match = text.trim().match(/^[+-\u2212]?\d*\.(\d+)$/);
  if (match === null) {
    return 0;
  }
  return match[1].length;
}

/**
 * Returns the simple fraction that a typed decimal was rounded from. Returns
 * the number itself when there is none, or when it has too few decimals.
 */
export function undoRounding(value, text) {
  const decimals = countDecimals(text);
  if (decimals < MIN_DECIMALS) {
    return value;
  }

  // Rounding changes a number by at most half a step of the last decimal.
  const largestChange = 0.5 / Math.pow(10, decimals) + 1e-9;
  for (let bottom = 1; bottom <= LARGEST_BOTTOM; bottom++) {
    const candidate = Math.round(value * bottom) / bottom;
    if (Math.abs(candidate - value) <= largestChange) {
      return candidate;
    }
  }
  return value;
}

/**
 * Returns true when two answers are equal. An answer is a number or a list of
 * answers, such as the rows of a matrix.
 */
function areAnswersEqual(first, second) {
  if (Array.isArray(first)) {
    return first.length === second.length && first.every((entry, index) => areAnswersEqual(entry, second[index]));
  }
  return isEqual(first, second);
}

/**
 * Returns true when every number is within the near miss of the solution.
 */
function isNearMiss(answer, solution) {
  if (Array.isArray(solution)) {
    return solution.every((entry, index) => isNearMiss(answer[index], entry));
  }
  return Math.abs(answer - solution) <= NEAR_MISS * Math.max(1, Math.abs(solution));
}

/**
 * Checks an answer from js/pages/problem.js, which is { values, exactValues }.
 * exactValues has the fractions that rounded decimals stand for.
 */
export function isAnswerCorrect(problem, answer) {
  return problem.check(answer.values) || problem.check(answer.exactValues);
}

/**
 * Says what may be wrong. A problem can list common mistakes, as
 * { values, text }, and a wrong answer that matches one gets its text.
 */
export function describeWrongAnswer(problem, answer) {
  for (const mistake of problem.mistakes || []) {
    if (areAnswersEqual(mistake.values, answer.exactValues) && !problem.check(mistake.values)) {
      return "Not yet. " + mistake.text;
    }
  }
  const hasOnlyNumbers = problem.fields.every((field) => field.type !== "choice" && field.type !== "order");
  if (hasOnlyNumbers && isNearMiss(answer.exactValues, problem.solution)) {
    return "Very close. Check the rounding, or type a fraction.";
  }
  return "Not yet. Check your steps and try again.";
}
