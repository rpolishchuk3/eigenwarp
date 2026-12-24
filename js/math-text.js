// Shows LaTeX on the page with KaTeX, and turns matrices into LaTeX.
// index.html loads KaTeX before this file and makes it a global object.

const katex = window.katex;

/**
 * Replaces the content of an element with a rendered LaTeX formula.
 */
export function renderFormula(element, latex) {
  // Show broken LaTeX in red on the page instead of stopping the whole app.
  katex.render(latex, element, { throwOnError: false });
}

/**
 * Renders every element that has its LaTeX in a data-math attribute.
 */
export function renderStaticFormulas() {
  const elements = document.querySelectorAll("[data-math]");
  for (const element of elements) {
    renderFormula(element, element.dataset.math);
  }
}

/**
 * Fills an element with text in which formulas are written between $ signs.
 */
export function renderTextWithMath(element, text) {
  element.replaceChildren();

  // Splitting on $ puts plain text at even positions and formulas at odd ones.
  const parts = text.split("$");
  for (let index = 0; index < parts.length; index++) {
    if (index % 2 === 0) {
      element.append(parts[index]);
    } else {
      const formula = document.createElement("span");
      renderFormula(formula, parts[index]);
      element.append(formula);
    }
  }
}

/**
 * Rounds a number to two decimals and returns it as text.
 */
export function formatNumber(value) {
  const rounded = Math.round(value * 100) / 100;

  // JavaScript has a negative zero, which would look odd on the page.
  if (rounded === 0) {
    return "0";
  }
  return String(rounded);
}

/**
 * Returns the matrix as LaTeX code, ready to paste into notes.
 */
export function createMatrixLatex(matrix) {
  const firstRow = formatNumber(matrix.a) + " & " + formatNumber(matrix.b);
  const secondRow = formatNumber(matrix.c) + " & " + formatNumber(matrix.d);
  return "\\begin{bmatrix} " + firstRow + " \\\\ " + secondRow + " \\end{bmatrix}";
}
