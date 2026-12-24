// Random numbers, small matrix math and LaTeX for the practice problems.
//
// Here a matrix is a list of rows and a vector is a list of numbers, because
// the problems also need sizes other than 2x2.

import { createNumberLatexExact } from "../math-text.js";

export function randomInteger(minimum, maximum) {
  return minimum + Math.floor(Math.random() * (maximum - minimum + 1));
}

/**
 * Returns a random whole number that is not zero.
 */
export function randomNonzero(minimum, maximum) {
  let value = 0;
  while (value === 0) {
    value = randomInteger(minimum, maximum);
  }
  return value;
}

export function pick(list) {
  return list[randomInteger(0, list.length - 1)];
}

/**
 * Returns the list in a random order, which can also be the old order.
 */
export function shuffle(list) {
  const shuffled = [...list];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = randomInteger(0, index);
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

export function randomVector(size, minimum, maximum) {
  return Array.from({ length: size }, () => randomInteger(minimum, maximum));
}

export function isEqual(first, second) {
  return Math.abs(first - second) < 0.000001;
}

export function dot(first, second) {
  return first.reduce((sum, entry, index) => sum + entry * second[index], 0);
}

export function cross(u, v) {
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
}

/**
 * Returns first + factor * second.
 */
export function addMultiple(first, factor, second) {
  return first.map((entry, index) => entry + factor * second[index]);
}

export function areVectorsEqual(first, second) {
  return first.every((entry, index) => isEqual(entry, second[index]));
}

export function isZeroVector(vector) {
  return vector.every((entry) => isEqual(entry, 0));
}

/**
 * Returns true when first is a multiple of second and neither is zero.
 */
export function isMultiple(first, second) {
  if (isZeroVector(first) || isZeroVector(second)) {
    return false;
  }
  const factor = dot(first, second) / dot(second, second);
  return areVectorsEqual(first, second.map((entry) => entry * factor));
}

export function getColumn(matrix, index) {
  return matrix.map((row) => row[index]);
}

export function transpose(matrix) {
  return matrix[0].map((_entry, index) => getColumn(matrix, index));
}

export function multiply(left, right) {
  return left.map((row) => right[0].map((_entry, index) => dot(row, getColumn(right, index))));
}

export function apply(matrix, vector) {
  return matrix.map((row) => dot(row, vector));
}

export function areMatricesEqual(first, second) {
  return first.every((row, index) => areVectorsEqual(row, second[index]));
}

export function determinant2(matrix) {
  return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
}

export function inverse2(matrix) {
  const [[a, b], [c, d]] = matrix;
  const determinant = determinant2(matrix);
  return [
    [d / determinant, -b / determinant],
    [-c / determinant, a / determinant],
  ];
}

/**
 * Returns the largest size of any entry.
 */
export function findLargestEntry(matrix) {
  return Math.max(...matrix.flat().map(Math.abs));
}

/**
 * Returns a 2x2 matrix of whole numbers with determinant 1 or -1. Its inverse
 * has only whole numbers too.
 */
export function randomUnimodular() {
  const upper = randomNonzero(-2, 2);
  const lower = randomNonzero(-2, 2);
  const matrix = [
    [1 + upper * lower, upper],
    [lower, 1],
  ];
  if (Math.random() < 0.5) {
    return matrix.map((row) => [row[1], row[0]]);
  }
  return matrix;
}

/**
 * Calls create until the result passes the test.
 */
export function createUntil(create, isGood) {
  let result = create();
  while (!isGood(result)) {
    result = create();
  }
  return result;
}

export function numberLatex(value) {
  return createNumberLatexExact(value);
}

/**
 * Returns a number for use after another factor, with brackets if negative.
 */
export function factorLatex(value) {
  if (value < 0) {
    return "(" + numberLatex(value) + ")";
  }
  return numberLatex(value);
}

export function pointLatex(vector) {
  return "(" + vector.map(numberLatex).join(", ") + ")";
}

export function matrixLatex(matrix) {
  return "\\begin{bmatrix} " + matrix.map((row) => row.map(numberLatex).join(" & ")).join(" \\\\ ") + " \\end{bmatrix}";
}

/**
 * Returns a sum such as "2x - y" for the factors 2 and -1.
 */
export function sumLatex(factors, symbols) {
  let text = "";
  factors.forEach((factor, index) => {
    if (factor === 0) {
      return;
    }
    let size = numberLatex(Math.abs(factor));
    if (size === "1" && symbols[index] !== "") {
      size = "";
    }
    let sign = "";
    if (factor < 0) {
      sign = "-";
    } else if (text !== "") {
      sign = "+";
    }
    text = text + sign + size + symbols[index];
  });
  if (text === "") {
    return "0";
  }
  return text;
}

/**
 * Converts rows to the { a, b, c, d } form of the sandbox.
 */
export function toSandboxMatrix(matrix) {
  return { a: matrix[0][0], b: matrix[0][1], c: matrix[1][0], d: matrix[1][1] };
}

export function toSandboxVector(vector) {
  return { x: vector[0], y: vector[1] };
}

// The kinds of answer fields. A problem can have several of them.

export function numberField(label) {
  return { type: "number", label: label };
}

export function vectorField(label, size) {
  return { type: "vector", label: label, rows: size, columns: 1 };
}

export function matrixField(label, rows = 2, columns = 2) {
  return { type: "matrix", label: label, rows: rows, columns: columns };
}

export function choiceField(label, options) {
  return { type: "choice", label: label, options: options };
}
