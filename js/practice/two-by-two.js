// Small 2x2 tools that several chapters share.

import { getColumn, inverse2, isEqual, multiply } from "../math/rows.js";
import { pointLatex } from "./format.js";

const r = String.raw;

export function diagonalMatrix(first, second) {
  return [[first, 0], [0, second]];
}

/**
 * Returns P D P^-1.
 */
export function conjugate(basis, middle) {
  return multiply(multiply(basis, middle), inverse2(basis));
}

export function isDiagonal(matrix) {
  return isEqual(matrix[0][1], 0) && isEqual(matrix[1][0], 0);
}

export function columnsLatex(basis, names) {
  return names.map((name, index) => name + " = " + pointLatex(getColumn(basis, index))).join(r`,\; `);
}
