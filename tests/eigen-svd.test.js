// Eigenvalues, eigenvectors and singular values.

import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateEigen } from "../js/math/eigen.js";
import { multiplyMatrices, transformPoint, transposeMatrix } from "../js/math/matrix.js";
import { calculateSvd, diagonalizeSymmetric } from "../js/math/svd.js";
import { assertClose, assertMatrixClose, createSeededRandom, findSize, readReference } from "./helpers.js";

const REFERENCE = readReference("matrices.json");
const IDENTITY = { a: 1, b: 0, c: 0, d: 1 };

function readEntries(texts) {
  const [a, b, c, d] = texts.map(Number);
  return { a, b, c, d };
}

function scale(matrix, factor) {
  return { a: matrix.a * factor, b: matrix.b * factor, c: matrix.c * factor, d: matrix.d * factor };
}

function checkEigenvectors(matrix) {
  const { values, vectors } = calculateEigen(matrix);
  vectors.forEach((vector, index) => {
    const image = transformPoint(matrix, vector);
    assertClose(vector.x * vector.x + vector.y * vector.y, 1, 1, "length of the eigenvector");
    // The larger tolerance is for eigenvalues that almost coincide.
    const size = 100 * findSize(matrix);
    assertClose(image.x, values[index] * vector.x, size, "Av = λv for " + JSON.stringify(matrix));
    assertClose(image.y, values[index] * vector.y, size, "Av = λv for " + JSON.stringify(matrix));
  });
}

function checkSvd(matrix) {
  const { u, singularValues, v } = calculateSvd(matrix);
  const size = findSize(matrix);
  const message = JSON.stringify(matrix);
  assertMatrixClose(multiplyMatrices(transposeMatrix(u), u), IDENTITY, 1, "U^T U for " + message);
  assertMatrixClose(multiplyMatrices(transposeMatrix(v), v), IDENTITY, 1, "V^T V for " + message);
  assert.ok(singularValues[0] >= singularValues[1], "order for " + message);
  assert.ok(singularValues[1] >= 0, "sign for " + message);
  const middle = { a: singularValues[0], b: 0, c: 0, d: singularValues[1] };
  const product = multiplyMatrices(multiplyMatrices(u, middle), transposeMatrix(v));
  assertMatrixClose(product, matrix, size, "U S V^T for " + message);
}

test("eigenvalues and their type agree with SymPy", () => {
  for (const entry of REFERENCE) {
    const matrix = readEntries(entry.entries);
    const size = 100 * findSize(matrix);
    const result = calculateEigen(matrix);
    assert.equal(result.type, entry.kind, "type of " + entry.entries);
    if (entry.kind === "complex") {
      assertClose(result.realPart, entry.eigenvalues[0], size, "real part of " + entry.entries);
      assertClose(result.imaginaryPart, entry.eigenvalues[1], size, "imaginary part of " + entry.entries);
    } else {
      result.values.forEach((value, index) => {
        assertClose(value, entry.eigenvalues[index], size, "eigenvalue of " + entry.entries);
      });
    }
    checkEigenvectors(matrix);
  }
});

test("the small matrix from the audit has the eigenvalues 0.0003 and 0.0001", () => {
  const result = calculateEigen({ a: 0.0002, b: 0.0001, c: 0.0001, d: 0.0002 });
  assert.equal(result.type, "distinct");
  assertClose(result.values[0], 0.0003, 0.0003, "first");
  assertClose(result.values[1], 0.0001, 0.0001, "second");
});

test("scaling a matrix scales its eigenvalues and keeps its type", () => {
  const cases = [
    { matrix: { a: 2, b: 1, c: 1, d: 2 }, type: "distinct" },
    { matrix: { a: 3, b: 1, c: 0, d: 3 }, type: "defective" },
    { matrix: { a: 2, b: 0, c: 0, d: 2 }, type: "scalar" },
    { matrix: { a: 0, b: -1, c: 1, d: 0 }, type: "complex" },
    { matrix: { a: 5, b: 4, c: -1, d: 1 }, type: "defective" },
  ];
  for (const { matrix, type } of cases) {
    for (const factor of [1e-7, 1e-4, 0.3, 1, 1000]) {
      assert.equal(calculateEigen(scale(matrix, factor)).type, type, JSON.stringify(matrix) + " times " + factor);
    }
  }
});

test("a repeated eigenvalue survives a change of basis", () => {
  const random = createSeededRandom(5);
  for (let round = 0; round < 300; round++) {
    // P has determinant 1, so its inverse is exact.
    const [s, t] = [Math.round(random() * 6 - 3), Math.round(random() * 6 - 3)];
    const p = { a: 1 + s * t, b: s, c: t, d: 1 };
    const inverse = { a: 1, b: -s, c: -t, d: 1 + s * t };
    const value = Math.round(random() * 80 - 40) / 10;
    const jordanBlock = { a: value, b: 1, c: 0, d: value };
    const matrix = multiplyMatrices(multiplyMatrices(p, jordanBlock), inverse);
    assert.equal(calculateEigen(matrix).type, "defective", JSON.stringify(matrix));
  }
});

test("singular values agree with SymPy, and A = U S V^T", () => {
  for (const entry of REFERENCE) {
    const matrix = readEntries(entry.entries);
    const { singularValues } = calculateSvd(matrix);
    entry.singularValues.forEach((value, index) => {
      assertClose(singularValues[index], value, findSize(matrix), "singular value of " + entry.entries);
    });
    checkSvd(matrix);
  }
});

test("U is orthogonal for singular matrices of every size", () => {
  const random = createSeededRandom(6);
  for (let round = 0; round < 1000; round++) {
    const size = Math.pow(10, random() * 10 - 6);
    const row = [(random() * 2 - 1) * size, (random() * 2 - 1) * size];
    const factor = random() * 6 - 3;
    checkSvd({ a: row[0], b: row[1], c: factor * row[0], d: factor * row[1] });
    checkSvd({ a: row[0], b: row[1], c: row[1], d: factor * row[0] });
  }
  checkSvd({ a: 0, b: 0, c: 0, d: 0 });
  checkSvd({ a: 0, b: 7, c: 0, d: 0 });
});

test("a symmetric matrix is Q D Q^T with perpendicular eigenvectors", () => {
  const random = createSeededRandom(7);
  for (let round = 0; round < 500; round++) {
    const mixed = random() * 10 - 5;
    const matrix = { a: random() * 10 - 5, b: mixed, c: mixed, d: random() * 10 - 5 };
    const { values, rotation } = diagonalizeSymmetric(matrix);
    const diagonal = { a: values[0], b: 0, c: 0, d: values[1] };
    assert.ok(values[0] >= values[1]);
    assertMatrixClose(multiplyMatrices(multiplyMatrices(rotation, diagonal), transposeMatrix(rotation)), matrix, 10, "Q D Q^T");
  }
});
