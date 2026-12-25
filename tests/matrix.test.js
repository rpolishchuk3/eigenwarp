// Matrix products, determinants, inverses, rank and reduced forms.

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  areMatricesClose,
  calculateDeterminant,
  createIdentityMatrix,
  createRotationMatrix,
  invertMatrix,
  isSingular,
  keepsShapes,
  multiplyMatrices,
  transformPoint,
  transposeMatrix,
} from "../js/math/matrix.js";
import { interpolateFromIdentity, interpolateMatrices } from "../js/math/interpolation.js";
import { calculateRank, calculateReducedForm, findColumnSpaceDirection, findNullSpaceDirection } from "../js/math/subspaces.js";
import { areDependent } from "../js/math/vector.js";
import { assertClose, assertMatrixClose, createSeededRandom, findSize, matrixFromRows, readReference } from "./helpers.js";

const REFERENCE = readReference("matrices.json");
const SCALES = [1e-8, 1e-4, 0.01, 1, 100, 1e4];

function readEntries(texts) {
  const [a, b, c, d] = texts.map(Number);
  return { a, b, c, d };
}

function createRandomMatrix(random, size = 10) {
  const createEntry = () => (random() * 2 - 1) * size;
  return { a: createEntry(), b: createEntry(), c: createEntry(), d: createEntry() };
}

test("determinant and rank agree with SymPy", () => {
  for (const entry of REFERENCE) {
    const matrix = readEntries(entry.entries);
    const size = findSize(matrix);
    assertClose(calculateDeterminant(matrix), entry.determinant, size * size, "det of " + entry.entries);
    assert.equal(calculateRank(matrix), entry.rank, "rank of " + entry.entries);
    assert.equal(isSingular(matrix), entry.rank < 2, "singular " + entry.entries);
  }
});

test("a matrix keeps its rank when all entries are scaled", () => {
  const cases = [
    { rows: [[2, 1], [1, 2]], rank: 2 },
    { rows: [[1, 1], [1, 1.001]], rank: 2 },
    { rows: [[1, 2], [2, 4]], rank: 1 },
    { rows: [[1 / 3, 2 / 3], [1 / 7, 2 / 7]], rank: 1 },
    { rows: [[0, 5], [0, 0]], rank: 1 },
    { rows: [[0, 0], [0, 0]], rank: 0 },
  ];
  for (const { rows, rank } of cases) {
    for (const scale of SCALES) {
      const matrix = matrixFromRows(rows.map((row) => row.map((entry) => entry * scale)));
      assert.equal(calculateRank(matrix), rank, JSON.stringify(rows) + " times " + scale);
    }
  }
});

test("the small matrix from the audit is invertible", () => {
  const matrix = { a: 0.0002, b: 0.0001, c: 0.0001, d: 0.0002 };
  assert.equal(calculateRank(matrix), 2);
  assertClose(calculateDeterminant(matrix), 3e-8, 1e-8, "det");
  assert.ok(areMatricesClose(multiplyMatrices(matrix, invertMatrix(matrix)), createIdentityMatrix()));
});

test("determinants of short decimals are exact", () => {
  const cases = [
    { matrix: { a: 1, b: 1, c: 1, d: 1.001 }, determinant: 0.001 },
    { matrix: { a: 0.0002, b: 0.0001, c: 0.0001, d: 0.0002 }, determinant: 3e-8 },
    { matrix: { a: 0.1, b: 0.2, c: 0.3, d: 0.4 }, determinant: -0.02 },
    { matrix: { a: 1.1, b: 2.2, c: 3.3, d: 4.4 }, determinant: -2.42 },
    { matrix: { a: 9999.99, b: 0.01, c: 10000, d: 0.01 }, determinant: -0.0001 },
  ];
  for (const { matrix, determinant } of cases) {
    assert.equal(calculateDeterminant(matrix), determinant);
  }
});

test("products follow the rules of matrix algebra", () => {
  const random = createSeededRandom(1);
  for (let round = 0; round < 500; round++) {
    const [a, b, c] = [createRandomMatrix(random), createRandomMatrix(random), createRandomMatrix(random)];
    const vector = { x: random() * 5, y: random() * 5 };
    assertMatrixClose(multiplyMatrices(multiplyMatrices(a, b), c), multiplyMatrices(a, multiplyMatrices(b, c)), 1e4, "(AB)C = A(BC)");
    assertMatrixClose(
      transposeMatrix(multiplyMatrices(a, b)),
      multiplyMatrices(transposeMatrix(b), transposeMatrix(a)),
      1e3,
      "(AB)^T = B^T A^T"
    );
    assertClose(
      calculateDeterminant(multiplyMatrices(a, b)),
      calculateDeterminant(a) * calculateDeterminant(b),
      1e5,
      "det(AB) = det(A)det(B)"
    );
    const first = transformPoint(multiplyMatrices(a, b), vector);
    const second = transformPoint(a, transformPoint(b, vector));
    assertClose(first.x, second.x, 1e4, "(AB)x = A(Bx)");
    assertClose(first.y, second.y, 1e4, "(AB)x = A(Bx)");
  }
});

test("order matters in a product", () => {
  const shear = { a: 1, b: 1, c: 0, d: 1 };
  const stretch = { a: 2, b: 0, c: 0, d: 1 };
  assertMatrixClose(multiplyMatrices(shear, stretch), { a: 2, b: 1, c: 0, d: 1 }, 1, "shear after stretch");
  assertMatrixClose(multiplyMatrices(stretch, shear), { a: 2, b: 2, c: 0, d: 1 }, 1, "stretch after shear");
});

test("an inverse undoes its matrix, and singular matrices have none", () => {
  const random = createSeededRandom(2);
  for (const scale of SCALES) {
    for (let round = 0; round < 100; round++) {
      const matrix = createRandomMatrix(random, scale);
      const inverse = invertMatrix(matrix);
      assert.ok(inverse !== null);
      const product = multiplyMatrices(matrix, inverse);
      assertMatrixClose(product, createIdentityMatrix(), 1e4, "A times its inverse at scale " + scale);
    }
  }
  assert.equal(invertMatrix({ a: 1, b: 2, c: 2, d: 4 }), null);
  assert.equal(invertMatrix({ a: 0, b: 0, c: 0, d: 0 }), null);
});

test("a product with a singular matrix stays singular", () => {
  const random = createSeededRandom(3);
  for (let round = 0; round < 500; round++) {
    const factor = random() * 4 - 2;
    const row = [random() * 7, random() * 7];
    const singular = { a: row[0], b: row[1], c: factor * row[0], d: factor * row[1] };
    const other = createRandomMatrix(random);
    assert.equal(calculateRank(singular), 1);
    assert.equal(calculateRank(multiplyMatrices(singular, other)), 1);
    assert.equal(calculateRank(multiplyMatrices(other, singular)), 1);
  }
});

test("the reduced form has the right shape and null space", () => {
  for (const entry of REFERENCE) {
    const matrix = readEntries(entry.entries);
    const reduced = calculateReducedForm(matrix);
    if (entry.rank === 2) {
      assert.deepEqual(reduced, createIdentityMatrix());
    } else if (entry.rank === 0) {
      assert.deepEqual(reduced, { a: 0, b: 0, c: 0, d: 0 });
    } else {
      const image = transformPoint(matrix, findNullSpaceDirection(matrix));
      const size = findSize(matrix) * Math.max(1, Math.abs(reduced.b));
      assertClose(image.x, 0, size, "null space of " + entry.entries);
      assertClose(image.y, 0, size, "null space of " + entry.entries);
      assert.ok(areDependent(findColumnSpaceDirection(matrix), transformPoint(matrix, { x: 1, y: 2 })) || size === 0);
    }
  }
});

test("rotations keep shapes and turn by the right angle", () => {
  for (let angle = 0; angle <= 360; angle += 15) {
    const rotation = createRotationMatrix(angle);
    assert.ok(keepsShapes(rotation));
    assertClose(calculateDeterminant(rotation), 1, 1, "det of a rotation");
    const inverse = createRotationMatrix(-angle);
    assert.ok(areMatricesClose(multiplyMatrices(rotation, inverse), createIdentityMatrix()), "angle " + angle);
  }
});

test("animations start at I, end at A, and rotations never shrink", () => {
  const random = createSeededRandom(4);
  for (let round = 0; round < 200; round++) {
    const [start, end] = [createRandomMatrix(random), createRandomMatrix(random)];
    assertMatrixClose(interpolateFromIdentity(end, 0), createIdentityMatrix(), 10, "t = 0");
    assert.deepEqual(interpolateFromIdentity(end, 1), end);
    assertMatrixClose(interpolateMatrices(start, end, 0), start, 1e3, "start");
    assert.deepEqual(interpolateMatrices(start, end, 1), end);
  }
  for (let step = 0; step <= 10; step++) {
    const halfTurn = interpolateFromIdentity({ a: -1, b: 0, c: 0, d: -1 }, step / 10);
    assertClose(calculateDeterminant(halfTurn), 1, 1, "half turn at step " + step);
  }
});
