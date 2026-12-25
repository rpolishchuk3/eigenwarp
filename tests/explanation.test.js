// The sentences of the sandbox panel about a matrix.

import assert from "node:assert/strict";
import { test } from "node:test";
import { describeEigen, describeSingularValues, describeSubspaces } from "../js/sandbox/cards.js";
import { describeMatrix } from "../js/sandbox/explanation.js";
import { assertText } from "./latex.js";

const MATRICES = {
  identity: { a: 1, b: 0, c: 0, d: 1 },
  rotation: { a: 0, b: -1, c: 1, d: 0 },
  scaling: { a: 2, b: 0, c: 0, d: 2 },
  reflection: { a: 1, b: 0, c: 0, d: -1 },
  shear: { a: 1, b: 1, c: 0, d: 1 },
  flip: { a: 1, b: 2, c: 3, d: 1 },
  collapse: { a: 1, b: 2, c: 2, d: 4 },
  zero: { a: 0, b: 0, c: 0, d: 0 },
};

test("every sentence uses the name of the matrix it describes", () => {
  for (const [kind, matrix] of Object.entries(MATRICES)) {
    const { summary, details } = describeMatrix(matrix, "BA");
    const text = [summary, ...details].join(" ");
    [summary, ...details].forEach(assertText);
    assert.doesNotMatch(text, /\\det\(\)|\$\$/, kind + ": " + text);
    if (text.includes("\\det")) {
      assert.match(text, /\\det\(BA\)/, kind);
    }
  }
});

test("a matrix with determinant 0 is said to have no inverse", () => {
  const text = describeMatrix(MATRICES.collapse, "A").details.join(" ");
  assert.match(text, /\\det\(A\) = 0/);
  assert.match(text, /\$A\$ has no inverse/);
});

test("the cards use the name of the matrix too", () => {
  for (const matrix of Object.values(MATRICES)) {
    for (const describe of [describeSubspaces, describeEigen, describeSingularValues]) {
      for (const sentence of describe(matrix, "AB")) {
        assertText(sentence);
        assert.doesNotMatch(sentence, /\\det\(\)|\\mathrm\{\w+\}\(\)|\(A\)/, sentence);
      }
    }
  }
});
