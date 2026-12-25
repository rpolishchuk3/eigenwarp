// The live determinant formula in the panel.
//
// KaTeX renders the formula once. After that only the numbers inside it
// change, which is fast enough to do on every frame of a drag.

import { isCommandTrusted } from "../math-text.js";
import { formatEntry, isEntryExact } from "../number-format.js";
import { calculateDeterminant } from "../math/matrix.js";

// \htmlId gives a number an id, and \htmlClass gives it an arrow colour.
const DETERMINANT_LATEX = String.raw`
  \begin{aligned}
    \det(NAME) &= \htmlClass{i-hat-value}{a}\,\htmlClass{j-hat-value}{d}
      - \htmlClass{j-hat-value}{b}\,\htmlClass{i-hat-value}{c} \\
    &\mathrel{\htmlId{formula-entries-relation}{=}}
       (\htmlClass{i-hat-value}{\htmlId{formula-a}{0}})
       (\htmlClass{j-hat-value}{\htmlId{formula-d}{0}})
      - (\htmlClass{j-hat-value}{\htmlId{formula-b}{0}})
        (\htmlClass{i-hat-value}{\htmlId{formula-c}{0}}) \\
    \det(NAME) &\mathrel{\htmlId{formula-result-relation}{=}} \htmlId{formula-result}{0}
  \end{aligned}
`;

const container = document.getElementById("determinant-formula");

// The name in the rendered formula, such as "A" or "BA".
let shownName = null;

/**
 * Renders the formula with placeholder numbers, once for every new name.
 */
function renderDeterminantFormula(name) {
  shownName = name;
  window.katex.render(DETERMINANT_LATEX.replaceAll("NAME", name), container, {
    trust: isCommandTrusted,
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
  const text = formatEntry(value).replaceAll("-", "\u2212");
  document.getElementById(id).textContent = text;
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
export function updateDeterminantFormula(matrix, name) {
  if (shownName !== name) {
    renderDeterminantFormula(name);
  }
  const determinant = calculateDeterminant(matrix);

  setFormulaNumber("formula-a", matrix.a);
  setFormulaNumber("formula-b", matrix.b);
  setFormulaNumber("formula-c", matrix.c);
  setFormulaNumber("formula-d", matrix.d);
  setFormulaNumber("formula-result", determinant);

  const areEntriesExact = [matrix.a, matrix.b, matrix.c, matrix.d].every(isEntryExact);
  setFormulaRelation("formula-entries-relation", areEntriesExact);
  setFormulaRelation("formula-result-relation", isEntryExact(determinant));

  container.setAttribute("aria-label", "The determinant of " + name + " is " + formatEntry(determinant));
}
