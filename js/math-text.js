// Shows LaTeX on the page with KaTeX.
// index.html loads KaTeX before this file and makes it a global object.

const katex = window.katex;

// Stops LaTeX that would expand forever.
const MAX_MACRO_EXPANSIONS = 100;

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
