// Checks the texts of the app with the real KaTeX.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// KaTeX is a script for the browser, so run it as a script and not as a
// module. The document tells it that the page is not in an old mode.
const context = vm.createContext({ document: { compatMode: "CSS1Compat" }, console: console });
context.self = context;
vm.runInContext(readFileSync(new URL("../vendor/katex/katex.min.js", import.meta.url), "utf8"), context);

const checkedFormulas = new Set();

/**
 * Fails when KaTeX cannot read a formula.
 */
export function assertFormula(latex) {
  if (checkedFormulas.has(latex)) {
    return;
  }
  checkedFormulas.add(latex);
  try {
    context.katex.renderToString(latex, { throwOnError: true, strict: false, trust: true });
  } catch (error) {
    assert.fail("KaTeX cannot read " + latex + ": " + error.message);
  }
}

/**
 * Checks a text with formulas between $ signs. It also finds values that were
 * never filled in.
 */
export function assertText(text) {
  assert.equal(typeof text, "string");
  assert.doesNotMatch(text, /undefined|NaN|Infinity|\[object|\bnull\b(?! space)/, text);
  const parts = text.split("$");
  assert.equal(parts.length % 2, 1, "Odd number of $ signs in: " + text);
  parts.forEach((part, index) => {
    if (index % 2 === 1) {
      assertFormula(part);
    }
  });
}
