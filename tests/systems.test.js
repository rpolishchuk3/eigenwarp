// Systems of equations, row reduction, projections and changes of basis.

import assert from "node:assert/strict";
import { test } from "node:test";
import { convertFractionToNumber, createFraction, formatFraction } from "../js/math/fraction.js";
import { invertMatrix, multiplyMatrices, transformPoint } from "../js/math/matrix.js";
import { readNumber } from "../js/math/number-input.js";
import { fitLine, orthogonalize, projectOntoLine } from "../js/math/orthogonality.js";
import { reduceRows } from "../js/math/row-reduction.js";
import { findClosestImage, findPreimage, solveSystem, steerMatrix } from "../js/math/system.js";
import { areDependent, calculateDotProduct, calculateLength, subtractVectors } from "../js/math/vector.js";
import { assertClose, assertMatrixClose, createSeededRandom, findSize, readReference } from "./helpers.js";

function readEntries(texts) {
  const [a, b, c, d] = texts.map(Number);
  return { a, b, c, d };
}

test("the number of solutions agrees with SymPy", () => {
  for (const entry of readReference("matrices.json")) {
    const matrix = readEntries(entry.entries);
    const target = { x: Number(entry.target[0]), y: Number(entry.target[1]) };
    const result = solveSystem(matrix, target);
    const message = entry.entries + " and b = " + entry.target;
    assert.equal(result.type, entry.solutionType, message);
    if (result.type === "unique") {
      const size = Math.max(1, Math.abs(entry.solution[0]), Math.abs(entry.solution[1]));
      assertClose(result.solution.x, entry.solution[0], size, message);
      assertClose(result.solution.y, entry.solution[1], size, message);
    }
    if (result.type === "line") {
      const image = transformPoint(matrix, result.solution);
      const size = Math.max(findSize(matrix), Math.abs(target.x), Math.abs(target.y));
      assertClose(image.x, target.x, size, message);
      assertClose(image.y, target.y, size, message);
    }
  }
});

test("the almost singular system from the audit has the solution (1, 1)", () => {
  const { type, solution } = solveSystem({ a: 1, b: 1, c: 1, d: 1.001 }, { x: 2, y: 2.001 });
  assert.equal(type, "unique");
  assertClose(solution.x, 1, 1, "x");
  assertClose(solution.y, 1, 1, "y");
});

test("a system keeps its type when both sides are scaled", () => {
  const systems = [
    { matrix: [2, 1, 1, 2], target: [3, 3], type: "unique" },
    { matrix: [1, 2, 2, 4], target: [3, 6], type: "line" },
    { matrix: [1, 2, 2, 4], target: [3, 5], type: "none" },
    { matrix: [0, 0, 0, 0], target: [0, 1], type: "none" },
    { matrix: [0, 0, 0, 0], target: [0, 0], type: "plane" },
  ];
  for (const { matrix, target, type } of systems) {
    for (const scale of [1e-7, 1e-3, 1, 1000]) {
      const [a, b, c, d] = matrix.map((entry) => entry * scale);
      const result = solveSystem({ a, b, c, d }, { x: target[0] * scale, y: target[1] * scale });
      assert.equal(result.type, type, matrix + " times " + scale);
    }
  }
});

test("an unreachable target gets its closest reachable point", () => {
  const random = createSeededRandom(11);
  for (let round = 0; round < 300; round++) {
    const row = [random() * 6 - 3, random() * 6 - 3];
    const matrix = { a: row[0], b: row[1], c: 2 * row[0], d: 2 * row[1] };
    const target = { x: random() * 8 - 4, y: random() * 8 - 4 };
    const closest = findClosestImage(matrix, target);
    const error = subtractVectors(target, closest);
    assertClose(calculateDotProduct(error, { x: 1, y: 2 }), 0, 20, "the error is perpendicular to the columns");
    const image = transformPoint(matrix, findPreimage(matrix, closest, { x: 1, y: 1 }));
    assertClose(image.x, closest.x, 1e3, "preimage");
    assertClose(image.y, closest.y, 1e3, "preimage");
  }
});

test("dragging Ax can change A so that it sends x to the new point", () => {
  const random = createSeededRandom(12);
  for (let round = 0; round < 200; round++) {
    const matrix = { a: random(), b: random(), c: random(), d: random() };
    const vector = { x: random() * 3 + 0.5, y: random() * 3 };
    const image = { x: random() * 5, y: random() * 5 };
    const result = transformPoint(steerMatrix(matrix, vector, image), vector);
    assertClose(result.x, image.x, 100, "x");
    assertClose(result.y, image.y, 100, "y");
  }
});

test("row reduction agrees with SymPy, entry by entry", () => {
  for (const entry of readReference("reductions.json")) {
    const rows = entry.rows.map((row) => row.map((text) => readNumber(text).fraction));
    const variableCount = rows[0].length - 1;
    const result = reduceRows(rows, variableCount);
    assert.deepEqual(result.pivotColumns, entry.pivots);
    const reducedLeft = result.rows.map((row) => row.slice(0, variableCount).map(formatFraction));
    assert.deepEqual(reducedLeft, entry.reducedLeft, JSON.stringify(entry.rows));

    const isConsistent = result.rows.slice(result.pivotColumns.length).every((row) => row[variableCount].top === 0n);
    assert.equal(isConsistent, entry.isConsistent, JSON.stringify(entry.rows));
  }
});

test("row reduction of [A | I] gives the inverse", () => {
  const random = createSeededRandom(13);
  for (let round = 0; round < 100; round++) {
    const entries = Array.from({ length: 9 }, () => BigInt(Math.round(random() * 10 - 5)));
    const rows = [0, 1, 2].map((row) => {
      const left = entries.slice(3 * row, 3 * row + 3).map((entry) => createFraction(entry));
      const right = [0, 1, 2].map((column) => createFraction(BigInt(row === column)));
      return [...left, ...right];
    });
    const result = reduceRows(rows, 3);
    if (result.pivotColumns.length < 3) {
      continue;
    }

    // Multiply A by the right half with ordinary numbers.
    for (let row = 0; row < 3; row++) {
      for (let column = 0; column < 3; column++) {
        let sum = 0;
        for (let index = 0; index < 3; index++) {
          sum = sum + convertFractionToNumber(rows[row][index]) * convertFractionToNumber(result.rows[index][3 + column]);
        }
        assertClose(sum, Number(row === column), 100, "A times its inverse");
      }
    }
  }
});

test("projections leave an error that is perpendicular to the line", () => {
  const random = createSeededRandom(14);
  for (let round = 0; round < 300; round++) {
    const point = { x: random() * 10 - 5, y: random() * 10 - 5 };
    const direction = { x: random() * 4 - 2, y: random() * 4 - 2 };
    const projection = projectOntoLine(point, direction);
    assertClose(calculateDotProduct(subtractVectors(point, projection), direction), 0, 100, "error");
    assert.ok(areDependent(projection, direction));
    const twice = projectOntoLine(projection, direction);
    assertClose(twice.x, projection.x, 100, "projecting twice changes nothing");
  }
});

test("Gram-Schmidt gives perpendicular unit vectors", () => {
  const random = createSeededRandom(15);
  for (let round = 0; round < 300; round++) {
    const first = { x: random() * 6 - 3, y: random() * 6 - 3 };
    const second = { x: random() * 6 - 3, y: random() * 6 - 3 };
    const { firstUnit, secondUnit, projection, remainder } = orthogonalize(first, second);
    assertClose(calculateLength(firstUnit), 1, 1, "length of q1");
    assertClose(calculateLength(secondUnit), 1, 1, "length of q2");
    assertClose(calculateDotProduct(firstUnit, secondUnit), 0, 1e3, "q1 · q2");
    assertClose(projection.x + remainder.x, second.x, 10, "the parts add up");
  }
});

test("the least squares line has errors perpendicular to the columns", () => {
  const random = createSeededRandom(16);
  for (let round = 0; round < 200; round++) {
    const points = [1, 2, 3, 4, 5].map((x) => ({ x: x + random(), y: random() * 5 }));
    const { line } = fitLine(points);
    let errorSum = 0;
    let weightedErrorSum = 0;
    for (const point of points) {
      const error = point.y - line.intercept - line.slope * point.x;
      errorSum = errorSum + error;
      weightedErrorSum = weightedErrorSum + error * point.x;
    }
    assertClose(errorSum, 0, 1e3, "first column");
    assertClose(weightedErrorSum, 0, 1e3, "second column");
  }
  const sameX = [{ x: 2, y: 1 }, { x: 2, y: 5 }];
  assert.equal(fitLine(sameX).line, null);
});

test("coordinates in a new basis describe the same vector and map", () => {
  const random = createSeededRandom(17);
  const createEntry = () => random() * 6 - 3;
  for (let round = 0; round < 300; round++) {
    const p = { a: createEntry(), b: createEntry(), c: createEntry(), d: createEntry() };
    const matrix = { a: createEntry(), b: createEntry(), c: createEntry(), d: createEntry() };
    const vector = { x: createEntry(), y: createEntry() };
    const inverse = invertMatrix(p);
    const coordinates = transformPoint(inverse, vector);
    const back = transformPoint(p, coordinates);
    assertClose(back.x, vector.x, 1e4, "P[v] = v");
    assertClose(back.y, vector.y, 1e4, "P[v] = v");

    const newMatrix = multiplyMatrices(multiplyMatrices(inverse, matrix), p);
    const inNewBasis = transformPoint(p, transformPoint(newMatrix, coordinates));
    const direct = transformPoint(matrix, vector);
    assertClose(inNewBasis.x, direct.x, 1e5, "P(P^-1 A P)[v] = Av");
    assertClose(inNewBasis.y, direct.y, 1e5, "P(P^-1 A P)[v] = Av");
    assertMatrixClose(multiplyMatrices(p, inverse), { a: 1, b: 0, c: 0, d: 1 }, 1e4, "P P^-1");
  }
});
