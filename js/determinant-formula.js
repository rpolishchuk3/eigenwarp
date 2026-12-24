// The live determinant formula in the panel.
//
// KaTeX renders the formula once. After that only the numbers inside it
// change, which is fast enough to do on every frame of a drag.

import { formatNumber } from "./math-text.js";
import { calculateDeterminant } from "./matrix.js";

// \htmlId gives a number an id, and \htmlClass gives it an arrow colour.
const DETERMINANT_LATEX = String.raw`
  \begin{aligned}
    \det(A) &= \htmlClass{i-hat-value}{a}\,\htmlClass{j-hat-value}{d}
      - \htmlClass{j-hat-value}{b}\,\htmlClass{i-hat-value}{c} \\
    &\mathrel{\htmlId{formula-entries-relation}{=}}
       (\htmlClass{i-hat-value}{\htmlId{formula-a}{0}})
       (\htmlClass{j-hat-value}{\htmlId{formula-d}{0}})
      - (\htmlClass{j-hat-value}{\htmlId{formula-b}{0}})
        (\htmlClass{i-hat-value}{\htmlId{formula-c}{0}}) \\
    \det(A) &\mathrel{\htmlId{formula-result-relation}{=}} \htmlId{formula-result}{0}
  \end{aligned}
`;

// Differences smaller than this come from decimal arithmetic, not rounding.
const TOLERANCE = 0.000001;

const container = document.getElementById("determinant-formula");

/**
 * Renders the formula with placeholder numbers. Call this once.
 */
export function createDeterminantFormula() {
  window.katex.render(DETERMINANT_LATEX, container, {
    // KaTeX only allows ids and classes in LaTeX that we say we trust.
    trust: true,
    strict: false,
    // Skip the hidden copy for screen readers, because it would keep the
    // placeholder numbers. The label set below replaces it.
    output: "html",
  });
}

/**
 * Writes a number into one place of the rendered formula.
 */
function setFormulaNumber(id, value) {
  // Use the real minus sign, which is wider than a hyphen.
  const text = formatNumber(value).replace("-", "\u2212");
  document.getElementById(id).textContent = text;
}

/**
 * Returns true when showing the number with two decimals loses nothing.
 */
function isShownExactly(value) {
  return Math.abs(value - Number(formatNumber(value))) < TOLERANCE;
}

/**
 * Shows "=" when the numbers after it are exact, and "≈" when they are rounded.
 */
function setFormulaRelation(id, isExact) {
  let symbol = "≈";
  if (isExact) {
    symbol = "=";
  }
  document.getElementById(id).textContent = symbol;
}

/**
 * Updates the numbers in the formula to match the matrix.
 */
export function updateDeterminantFormula(matrix) {
  const determinant = calculateDeterminant(matrix);

  setFormulaNumber("formula-a", matrix.a);
  setFormulaNumber("formula-b", matrix.b);
  setFormulaNumber("formula-c", matrix.c);
  setFormulaNumber("formula-d", matrix.d);
  setFormulaNumber("formula-result", determinant);

  const areEntriesExact =
    isShownExactly(matrix.a) &&
    isShownExactly(matrix.b) &&
    isShownExactly(matrix.c) &&
    isShownExactly(matrix.d);
  setFormulaRelation("formula-entries-relation", areEntriesExact);
  setFormulaRelation("formula-result-relation", isShownExactly(determinant));

  container.setAttribute("aria-label", "The determinant of A is " + formatNumber(determinant));
}
