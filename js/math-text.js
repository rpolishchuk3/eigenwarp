// Shows LaTeX on the page with KaTeX, and turns matrices into LaTeX.
// index.html loads KaTeX before this file and makes it a global object.

const katex = window.katex;

// The text now shown in each element, kept to notice when it changes.
const shownTexts = new WeakMap();

/**
 * Replaces the content of an element with a rendered LaTeX formula.
 */
export function renderFormula(element, latex) {
  // Show broken LaTeX in red on the page instead of stopping the whole app.
  // KaTeX needs trust to accept \htmlClass, which gives numbers their colours.
  // All LaTeX here comes from our own code, never from the page address.
  katex.render(latex, element, { throwOnError: false, trust: true, strict: false });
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
  // Rendering LaTeX is slow, so do nothing when the text is still the same.
  if (shownTexts.get(element) === text) {
    return;
  }
  shownTexts.set(element, text);

  element.replaceChildren();

  // Move a full stop or comma into the formula before it. Otherwise the
  // browser could start a new line with it.
  const textWithPunctuation = text.replaceAll("$.", "\\text{.}$").replaceAll("$,", "\\text{,}$");

  // Splitting on $ puts plain text at even positions and formulas at odd ones.
  const parts = textWithPunctuation.split("$");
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
 * Shows a list of sentences, reusing the list items that are already there.
 */
export function showSentences(list, sentences) {
  while (list.children.length < sentences.length) {
    list.appendChild(document.createElement("li"));
  }
  while (list.children.length > sentences.length) {
    list.lastElementChild.remove();
  }
  for (let index = 0; index < sentences.length; index++) {
    renderTextWithMath(list.children[index], sentences[index]);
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
 * Returns true when showing the number with two decimals loses nothing.
 */
export function isShownExactly(value) {
  return Math.abs(value - Number(formatNumber(value))) < 0.000001;
}

/**
 * Returns "= 0.5" for an exact number and "\approx 0.87" for a rounded one.
 */
export function createEqualityLatex(value) {
  if (isShownExactly(value)) {
    return "= " + formatNumber(value);
  }
  return "\\approx " + formatNumber(value);
}

/**
 * Returns the matrix as LaTeX code, ready to paste into notes.
 */
export function createMatrixLatex(matrix) {
  const firstRow = formatNumber(matrix.a) + " & " + formatNumber(matrix.b);
  const secondRow = formatNumber(matrix.c) + " & " + formatNumber(matrix.d);
  return "\\begin{bmatrix} " + firstRow + " \\\\ " + secondRow + " \\end{bmatrix}";
}
