// Shows LaTeX on the page with KaTeX, and turns matrices into LaTeX.
// index.html loads KaTeX before this file and makes it a global object.

import { createFractionLatex, findSimpleFraction, formatFraction } from "./math/fraction.js";

const katex = window.katex;

// Stops LaTeX that would expand forever.
const MAX_MACRO_EXPANSIONS = 100;

// When true, numbers such as 0.5 are written as 1/2 where possible.
let areFractionsShown = false;

// The text now shown in each element, kept to notice when it changes.
const shownTexts = new WeakMap();

/**
 * Allows the two commands that name parts of a formula, for colours and live
 * numbers. Everything else that needs trust, such as links, stays blocked.
 */
export function isCommandTrusted(context) {
  return context.command === "\\htmlClass" || context.command === "\\htmlId";
}

/**
 * Replaces the content of an element with a rendered LaTeX formula.
 */
export function renderFormula(element, latex, isDisplayed = false) {
  // Show broken LaTeX in red on the page instead of stopping the whole app.
  katex.render(latex, element, {
    displayMode: isDisplayed,
    throwOnError: false,
    trust: isCommandTrusted,
    maxExpand: MAX_MACRO_EXPANSIONS,
    strict: false,
  });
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
 * Chooses between fractions and decimals for all numbers.
 */
export function setFractionsShown(isShown) {
  areFractionsShown = isShown;
}

export function areFractionsChosen() {
  return areFractionsShown;
}

/**
 * Returns a number as text, rounded to two decimals or as an exact fraction.
 */
export function formatNumber(value) {
  if (areFractionsShown) {
    const fraction = findSimpleFraction(value);
    if (fraction !== null) {
      return formatFraction(fraction);
    }
  }
  return formatDecimal(value);
}

/**
 * Returns a number as LaTeX. Fractions are stacked, so 4/3 next to a symbol
 * cannot be misread.
 */
export function createNumberLatex(value) {
  if (areFractionsShown) {
    const fraction = findSimpleFraction(value);
    if (fraction !== null) {
      return createFractionLatex(fraction);
    }
  }
  return formatDecimal(value);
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
  return formatDecimal(value);
}

/**
 * Rounds a number to two decimals and returns it as text.
 */
export function formatDecimal(value) {
  const rounded = Math.round(value * 100) / 100;

  // JavaScript has a negative zero, which would look odd on the page.
  if (rounded === 0) {
    return "0";
  }
  return String(rounded);
}

/**
 * Returns true when formatNumber shows the number without rounding it.
 */
export function isShownExactly(value) {
  if (areFractionsShown && findSimpleFraction(value) !== null) {
    return true;
  }
  return Math.abs(value - Number(formatDecimal(value))) < 0.000001;
}

/**
 * Returns "= 0.5" for an exact number and "\approx 0.87" for a rounded one.
 */
export function createEqualityLatex(value) {
  if (isShownExactly(value)) {
    return "= " + createNumberLatex(value);
  }
  return "\\approx " + createNumberLatex(value);
}

/**
 * Returns the matrix as LaTeX code, ready to paste into notes.
 */
export function createMatrixLatex(matrix) {
  const firstRow = createNumberLatex(matrix.a) + " & " + createNumberLatex(matrix.b);
  const secondRow = createNumberLatex(matrix.c) + " & " + createNumberLatex(matrix.d);
  return "\\begin{bmatrix} " + firstRow + " \\\\ " + secondRow + " \\end{bmatrix}";
}

/**
 * Returns a sum such as "2x_1 - x_2" for the factors 2 and -1.
 * Terms with factor 0 are left out, and a factor of 1 is not written.
 */
export function createLinearExpression(factors, symbols) {
  let expression = "";
  for (let index = 0; index < factors.length; index++) {
    const size = createNumberLatex(Math.abs(factors[index]));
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
