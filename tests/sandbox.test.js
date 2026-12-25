// The state of the sandbox: limits, links, undo and redo.

import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateRank } from "../js/math/subspaces.js";
import { createSandboxAddress, loadSandboxState } from "../js/sandbox/link.js";
import {
  areAllowed,
  getCurrentMatrix,
  getSubject,
  resetState,
  setMatrix,
  setMode,
  setSecondMatrix,
  setTestVector,
  state,
} from "../js/sandbox/state.js";
import { canRedo, canUndo, redo, scheduleStep, undo } from "../js/sandbox/history.js";
import { assertMatrixClose, createSeededRandom } from "./helpers.js";

function open(address) {
  return loadSandboxState(new URLSearchParams(address.split("?")[1]));
}

test("a link brings back exactly the same numbers", () => {
  const random = createSeededRandom(31);
  for (let round = 0; round < 500; round++) {
    const createEntry = () => random() * 20 - 10;
    const matrix = { a: createEntry(), b: createEntry() / 3, c: Math.round(createEntry() + 11), d: 1 / 3 };
    const vector = { x: createEntry(), y: 2 / 7 };
    open(createSandboxAddress({ mode: "map", matrix: matrix, testVector: vector }));
    assert.deepEqual(state.baseMatrix, matrix);
    assert.deepEqual(state.testVector, vector);
  }
});

test("a singular matrix with fractions stays singular in a link", () => {
  const matrix = { a: 2 / 3, b: 1, c: 2, d: 3 };
  assert.equal(calculateRank(matrix), 1);
  open(createSandboxAddress({ matrix: matrix }));
  assert.equal(calculateRank(state.baseMatrix), 1);
});

test("a link keeps the lesson it came from, but no other text", () => {
  open(createSandboxAddress({ matrix: { a: 1, b: 0, c: 0, d: 1 }, origin: "determinants/signed-area" }));
  assert.equal(state.origin, "determinants/signed-area");
  open("#/sandbox?a=1&b=0&c=0&d=1&from=javascript:alert(1)");
  assert.equal(state.origin, null);
  open("#/sandbox?a=1&b=0&c=0&d=1&from=practice/<img>");
  assert.equal(state.origin, null);
});

test("bad values in a link are refused and named", () => {
  resetState();
  const before = { ...state.baseMatrix };
  assert.deepEqual(open("#/sandbox?a=1e400&b=0&c=0&d=1"), ["A"]);
  assert.deepEqual(state.baseMatrix, before);
  assert.deepEqual(open("#/sandbox?a=<script>&b=0&c=0&d=1&x=NaN&y=2"), ["A", "x"]);
  assert.deepEqual(state.baseMatrix, before);
  assert.deepEqual(open("#/sandbox?a=1&b=2&c=3&d=4&mode=nothing&layers=none,__proto__"), []);
  assert.equal(state.mode, "map");
});

test("numbers outside the limits never reach the state", () => {
  resetState();
  setMatrix({ a: 123456, b: 0, c: 0, d: 1 });
  assert.equal(state.baseMatrix.a, 1);
  setTestVector({ x: NaN, y: 1 });
  assert.equal(state.testVector.x, 2);
  assert.ok(areAllowed([0, 10000, -10000, 1e-9]));
  assert.ok(!areAllowed([Infinity]));
  assert.ok(!areAllowed([1e-12]));
});

test("in Compose the panel describes the product, in the chosen order", () => {
  resetState();
  setMode("compose");
  setMatrix({ a: 2, b: 0, c: 0, d: 1 });
  setSecondMatrix({ a: 1, b: 1, c: 0, d: 1 });
  state.order = "BA";
  assert.equal(getSubject().name, "BA");
  assertMatrixClose(getSubject().matrix, { a: 2, b: 1, c: 0, d: 1 }, 1, "BA");
  state.order = "AB";
  assertMatrixClose(getSubject().matrix, { a: 2, b: 2, c: 0, d: 1 }, 1, "AB");
  setMode("map");
  assert.equal(getSubject().name, "A");
});

test("the rotation slider turns the matrix and turns it back", () => {
  resetState();
  setMatrix({ a: 2, b: 0, c: 0, d: 1 });
  state.rotationAngle = 90;
  assertMatrixClose(getCurrentMatrix(), { a: 0, b: -1, c: 2, d: 0 }, 1, "turned");
  state.rotationAngle = 0;
  assert.deepEqual(getCurrentMatrix(), { a: 2, b: 0, c: 0, d: 1 });
});

test("undo and redo go through the saved steps", async () => {
  const waitForStep = () => new Promise((resolve) => scheduleStep(resolve));
  resetState();
  setMode("map");
  await waitForStep();
  setMatrix({ a: 2, b: 0, c: 0, d: 1 });
  await waitForStep();
  setMatrix({ a: 3, b: 0, c: 0, d: 1 });

  // This change was not saved yet, and undo still removes only it.
  assert.ok(canUndo());
  undo();
  assert.equal(state.baseMatrix.a, 2);
  undo();
  assert.equal(state.baseMatrix.a, 1);
  assert.ok(canRedo());
  redo();
  redo();
  assert.equal(state.baseMatrix.a, 3);
  assert.ok(!canRedo());
});
