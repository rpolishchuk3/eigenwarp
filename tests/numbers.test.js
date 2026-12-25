// Reading typed numbers and showing numbers honestly.

import assert from "node:assert/strict";
import { test } from "node:test";
import { countTypedDigits, readNumber } from "../js/math/number-input.js";
import {
  createEqualityLatex,
  createLinearExpression,
  createMatrixEqualityLatex,
  createMatrixLatex,
  createNumberLatexExact,
  createPointLatex,
  formatEntry,
  formatNumber,
  isEntryExact,
  setFractionsShown,
} from "../js/number-format.js";
import { speakText } from "../js/spoken-math.js";
import { createSeededRandom } from "./helpers.js";

test("reads whole numbers, decimals, fractions and powers of ten", () => {
  const cases = [
    ["3", 3],
    ["-0.25", -0.25],
    [".5", 0.5],
    ["5.", 5],
    ["+2", 2],
    [" 7 ", 7],
    ["\u22123", -3],
    ["2/3", 2 / 3],
    ["-4/6", -2 / 3],
    ["1/-2", -0.5],
    ["1.5/2", 0.75],
    ["1e3", 1000],
    ["1.5e-3", 0.0015],
    ["1.5E-3", 0.0015],
    ["1.001", 1.001],
    ["0.0002", 0.0002],
  ];
  for (const [text, value] of cases) {
    assert.equal(readNumber(text).value, value, text);
  }
});

test("explains every text that is not a number", () => {
  const cases = [
    ["", /empty/],
    ["abc", /not a number/],
    ["1/0", /Dividing by 0/],
    ["1/0.0", /Dividing by 0/],
    ["1,5", /1\.5/],
    ["sqrt(2)", /Roots/],
    ["√2", /Roots/],
    ["pi", /not supported/],
    ["1/2/3", /not a number/],
    ["2 3", /not a number/],
    ["1e999", /not a number/],
    ["Infinity", /not a number/],
    ["NaN", /not a number/],
    ["0x10", /not a number/],
    ["<b>1</b>", /not a number/],
  ];
  for (const [text, pattern] of cases) {
    const result = readNumber(text);
    assert.equal(result.value, undefined, text);
    assert.match(result.problem, pattern, text);
  }
});

test("knows when a number is only half typed", () => {
  for (const text of ["", "-", "1/", "2e", "2e-", "."]) {
    assert.equal(readNumber(text).isUnfinished, true, text);
  }
  assert.equal(readNumber("abc").isUnfinished, false);
});

test("counts the digits that matter", () => {
  assert.equal(countTypedDigits("0.0002"), 1);
  assert.equal(countTypedDigits("1.001"), 4);
  assert.equal(countTypedDigits("12345.6789012"), 12);
  assert.equal(countTypedDigits("2/3"), 0);
});

test("never rounds a typed number with up to ten digits", () => {
  const random = createSeededRandom(21);
  const cases = ["1.001", "2.001", "0.0002", "-3.14159", "0.123456789", "9999.999999", "1e-9"];
  for (let round = 0; round < 2000; round++) {
    const digits = 1 + Math.floor(random() * 9);
    cases.push(String(Number((random() * 200 - 100).toPrecision(digits))));
  }
  for (const text of cases) {
    const { value } = readNumber(text);
    assert.equal(Number(formatNumber(value)), value, text);
    assert.ok(createEqualityLatex(value).startsWith("= "), text);
  }
});

test("rounded numbers use the sign ≈", () => {
  assert.equal(createEqualityLatex(Math.SQRT2), "\\approx 1.4142");
  assert.equal(createEqualityLatex(0.5), "= 0.5");
  assert.equal(createEqualityLatex(0.1 + 0.2), "= 0.3");
  assert.match(createMatrixEqualityLatex({ a: Math.SQRT2, b: 0, c: 0, d: 1 }), /^\\approx/);
  assert.match(createMatrixEqualityLatex({ a: 1.001, b: 0, c: 0, d: 1 }), /^= /);
});

test("very small and very large numbers use powers of ten", () => {
  assert.equal(formatNumber(3e-8), "3e-8");
  assert.equal(createEqualityLatex(3e-8), "= 3 \\times 10^{-8}");
  assert.equal(formatNumber(-0), "0");
  assert.equal(readNumber(formatNumber(3e-8)).value, 3e-8);
});

test("fractions mode shows the same values as fractions", () => {
  setFractionsShown(true);
  try {
    assert.equal(formatNumber(0.5), "1/2");
    assert.equal(formatNumber(-2 / 3), "-2/3");
    assert.equal(formatNumber(1.001), "1001/1000");
    assert.equal(createEqualityLatex(Math.SQRT2), "\\approx 1.4142");
    assert.equal(createPointLatex({ x: 1 / 3, y: 2 }), "(\\tfrac{1}{3}, 2)");
  } finally {
    setFractionsShown(false);
  }
  assert.equal(formatNumber(0.5), "0.5");
});

test("matrix entries without a short decimal are shown as fractions", () => {
  assert.equal(createMatrixLatex({ a: 1 / 3, b: 0.5, c: 0, d: 1 }), "\\begin{bmatrix} \\tfrac{1}{3} & 0.5 \\\\ 0 & 1 \\end{bmatrix}");
  assert.equal(formatEntry(2 / 3), "2/3");
  assert.ok(isEntryExact(2 / 7));
  assert.ok(!isEntryExact(Math.PI));
});

test("practice numbers are always exact", () => {
  assert.equal(createNumberLatexExact(-2 / 3), "-\\tfrac{2}{3}");
  assert.equal(createNumberLatexExact(4), "4");
});

test("sums leave out zeros and ones", () => {
  assert.equal(createLinearExpression([2, -1], ["x_1", "x_2"]).trim(), "2x_1 - x_2");
  assert.equal(createLinearExpression([0, 0], ["x_1", "x_2"]), "0");
  assert.equal(createLinearExpression([1, 1.001], ["x_1", "x_2"]), "x_1 + 1.001x_2");
});

test("formulas have spoken names", () => {
  assert.equal(speakText("Map $A\\mathbf{x}$"), "Map A x");
  assert.equal(speakText("$P^{-1}AP$"), "P inverse AP");
  assert.match(speakText("$\\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}$"), /row 1: 1, 2; row 2: 3, 4/);
});
