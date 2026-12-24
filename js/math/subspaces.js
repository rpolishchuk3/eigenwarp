// Rank, row reduction, column space and null space of a 2x2 matrix.

import { calculateDeterminant, createIdentityMatrix, isClose } from "./matrix.js";

/**
 * Returns the rank, which is the dimension of the column space.
 */
export function calculateRank(matrix) {
  if (!isClose(calculateDeterminant(matrix), 0)) {
    return 2;
  }

  const isZeroMatrix =
    isClose(matrix.a, 0) && isClose(matrix.b, 0) && isClose(matrix.c, 0) && isClose(matrix.d, 0);
  if (isZeroMatrix) {
    return 0;
  }
  return 1;
}

/**
 * Returns the reduced row echelon form of the matrix.
 */
export function calculateReducedForm(matrix) {
  const rank = calculateRank(matrix);
  if (rank === 2) {
    return createIdentityMatrix();
  }
  if (rank === 0) {
    return { a: 0, b: 0, c: 0, d: 0 };
  }

  // With rank 1 the rows are multiples of each other, so one row is enough.
  // Use the row with the larger first entry as the pivot row.
  let pivot = matrix.a;
  let nextEntry = matrix.b;
  if (Math.abs(matrix.c) > Math.abs(matrix.a)) {
    pivot = matrix.c;
    nextEntry = matrix.d;
  }

  // A first column of zeros moves the pivot to the second column.
  if (isClose(pivot, 0)) {
    return { a: 0, b: 1, c: 0, d: 0 };
  }
  return { a: 1, b: nextEntry / pivot, c: 0, d: 0 };
}

/**
 * Returns the direction of the column space line of a rank 1 matrix.
 */
export function findColumnSpaceDirection(matrix) {
  // Both columns lie on the line, but one of them can be zero.
  if (isClose(matrix.a, 0) && isClose(matrix.c, 0)) {
    return { x: matrix.b, y: matrix.d };
  }
  return { x: matrix.a, y: matrix.c };
}

/**
 * Returns the direction of the null space line of a rank 1 matrix.
 */
export function findNullSpaceDirection(matrix) {
  // The reduced form has one equation, a * x + b * y = 0.
  // The point (-b, a) always solves it.
  const reduced = calculateReducedForm(matrix);
  return { x: -reduced.b, y: reduced.a };
}
