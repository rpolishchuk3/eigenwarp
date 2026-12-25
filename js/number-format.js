// Turns numbers into text and LaTeX.
//
// A number is shown exactly whenever it is short enough. Otherwise it is
// rounded, and the text around it should use ≈ instead of =. The functions
// called create...Equality... choose the right sign.

import {
  createFractionLatex,
  findExactFraction,
  findSimpleFraction,
  formatFraction,
} from "./math/fraction.js";

// A number with at most this many digits is written in full. The number boxes
// do not accept more digits, so typed numbers are never rounded.
export const MAX_EXACT_DIGITS = 10;

// Longer numbers, such as the square root of 2, keep this many digits.
const ROUNDED_DIGITS = 5;

// Outside these limits a number is written with a power of ten.
const SMALLEST_PLAIN_NUMBER = 0.0001;
const LARGEST_PLAIN_NUMBER = 10000000;

// When true, numbers such as 0.5 are written as 1/2 where possible.
let areFractionsShown = false;

/**
 * Chooses between fractions and decimals for all numbers.
 */
export function setFractionsShown(isShown) {
  areFractionsShown = isShown;
}

export function areFractionsChosen() {
  return areFractionsShown;
}

/**
 * Returns the number without the tiny error of the last digits. For example,
 * 0.30000000000000004 becomes 0.3.
 */
function removeRoundingError(value) {
  return Number(value.toPrecision(14));
}

function countDigits(value) {
  const [digits] = value.toExponential().split("e");
  return digits.replace("-", "").replace(".", "").length;
}

/**
 * Returns true when the decimal is short enough to be written in full.
 */
function isShortDecimal(value) {
  return countDigits(removeRoundingError(value)) <= MAX_EXACT_DIGITS;
}

/**
 * Returns the number that is shown as a decimal.
 */
function roundForDisplay(value) {
  if (isShortDecimal(value)) {
    return removeRoundingError(value);
  }
  return Number(value.toPrecision(ROUNDED_DIGITS));
}

/**
 * Returns the parts of a number such as 3 × 10^-8, or null when the plain
 * decimal is easier to read.
 */
function splitPowerOfTen(value) {
  const size = Math.abs(value);
  if (size === 0 || (size >= SMALLEST_PLAIN_NUMBER && size < LARGEST_PLAIN_NUMBER)) {
    return null;
  }
  const [digits, exponent] = value.toExponential().split("e");
  return { digits: digits, exponent: Number(exponent) };
}

/**
 * Returns a decimal as plain text, such as "0.75" or "3e-8". The number boxes
 * can read both forms.
 */
function formatDecimal(value) {
  const shown = roundForDisplay(value);

  // JavaScript has a negative zero, which would look odd on the page.
  if (shown === 0) {
    return "0";
  }
  const parts = splitPowerOfTen(shown);
  if (parts !== null) {
    return parts.digits + "e" + parts.exponent;
  }
  return String(shown);
}

function createDecimalLatex(value) {
  const shown = roundForDisplay(value);
  if (shown === 0) {
    return "0";
  }
  const parts = splitPowerOfTen(shown);
  if (parts === null) {
    return String(shown);
  }
  return parts.digits + " \\times 10^{" + parts.exponent + "}";
}

/**
 * Returns the fraction to show for a number, or null when it should be a
 * decimal.
 */
function chooseFraction(value) {
  if (areFractionsShown) {
    return findSimpleFraction(value);
  }
  return null;
}

/**
 * Returns a number as text, as an exact fraction or a decimal.
 */
export function formatNumber(value) {
  const fraction = chooseFraction(value);
  if (fraction !== null) {
    return formatFraction(fraction);
  }
  return formatDecimal(value);
}

/**
 * Returns a number as LaTeX. Fractions are stacked, so 4/3 next to a symbol
 * cannot be misread.
 */
export function createNumberLatex(value) {
  const fraction = chooseFraction(value);
  if (fraction !== null) {
    return createFractionLatex(fraction);
  }
  return createDecimalLatex(value);
}

/**
 * Returns true when formatNumber shows the number without rounding it.
 */
export function isShownExactly(value) {
  return chooseFraction(value) !== null || isShortDecimal(value);
}

/**
 * Returns the fraction for a number that has no short decimal, such as 2/3.
 */
function findNeededFraction(value) {
  if (areFractionsShown || !isShortDecimal(value)) {
    return findSimpleFraction(value);
  }
  return null;
}

/**
 * Returns a number as exact text for a number box, such as "1.001" or "2/3".
 * Only numbers that are neither get rounded.
 */
export function formatEntry(value) {
  const fraction = findNeededFraction(value);
  if (fraction !== null) {
    return formatFraction(fraction);
  }
  return formatDecimal(value);
}

/**
 * Returns an entry of a matrix or vector as LaTeX, exactly if possible.
 */
export function createEntryLatex(value) {
  const fraction = findNeededFraction(value);
  if (fraction !== null) {
    return createFractionLatex(fraction);
  }
  return createDecimalLatex(value);
}

/**
 * Returns true when formatEntry shows the number without rounding it.
 */
export function isEntryExact(value) {
  return isShortDecimal(value) || findSimpleFraction(value) !== null;
}

/**
 * Returns a number as LaTeX and always writes simple fractions as fractions.
 * The practice problems use it, because their answers are exact.
 */
export function createNumberLatexExact(value) {
  const fraction = findSimpleFraction(value);
  if (fraction !== null) {
    return createFractionLatex(fraction);
  }
  return createDecimalLatex(value);
}

/**
 * Returns "=" when all entries are shown exactly, and "\approx" otherwise.
 */
export function createRelation(entries) {
  if (entries.every(isEntryExact)) {
    return "=";
  }
  return "\\approx";
}

/**
 * Returns "= 0.5" for an exact number and "\approx 0.86603" for a rounded one.
 */
export function createEqualityLatex(value) {
  if (isShownExactly(value)) {
    return "= " + createNumberLatex(value);
  }
  return "\\approx " + createNumberLatex(value);
}

/**
 * Returns a point or vector as LaTeX, such as "(1, 1.001)".
 */
export function createPointLatex(point) {
  return "(" + createEntryLatex(point.x) + ", " + createEntryLatex(point.y) + ")";
}

/**
 * Returns a point with the sign in front, such as "= (1, 2)".
 */
export function createPointEqualityLatex(point) {
  return createRelation([point.x, point.y]) + " " + createPointLatex(point);
}

/**
 * Returns the matrix as LaTeX code, ready to paste into notes.
 */
export function createMatrixLatex(matrix) {
  const firstRow = createEntryLatex(matrix.a) + " & " + createEntryLatex(matrix.b);
  const secondRow = createEntryLatex(matrix.c) + " & " + createEntryLatex(matrix.d);
  return "\\begin{bmatrix} " + firstRow + " \\\\ " + secondRow + " \\end{bmatrix}";
}

/**
 * Returns the matrix with the sign in front, "=" or "\approx".
 */
export function createMatrixEqualityLatex(matrix) {
  return createRelation([matrix.a, matrix.b, matrix.c, matrix.d]) + " " + createMatrixLatex(matrix);
}

/**
 * Returns a sum such as "2x_1 - x_2" for the factors 2 and -1.
 * Terms with factor 0 are left out, and a factor of 1 is not written.
 */
export function createLinearExpression(factors, symbols) {
  let expression = "";
  for (let index = 0; index < factors.length; index++) {
    const size = createEntryLatex(Math.abs(factors[index]));
    if (size !== "0") {
      if (factors[index] < 0) {
        expression = expression + " - ";
      } else if (expression !== "") {
        expression = expression + " + ";
      }
      if (size !== "1" || symbols[index] === "") {
        expression = expression + size;
      }
      expression = expression + symbols[index];
    }
  }
  if (expression === "") {
    return "0";
  }
  return expression;
}

/**
 * Returns the exact fractions of a list of numbers, or null when one of them
 * has none.
 */
export function findExactFractions(values) {
  const fractions = values.map((value) => {
    if (isShortDecimal(value)) {
      return findExactFraction(removeRoundingError(value));
    }
    return findSimpleFraction(value);
  });
  if (fractions.includes(null)) {
    return null;
  }
  return fractions;
}
