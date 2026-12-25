// Rank, row reduction, column space and null space of a 2x2 matrix.

import { calculateLargestEntry, createIdentityMatrix, getEntryError, isSingular } from "./matrix.js";
import { isRoundingError } from "./precision.js";

/**
 * Returns the rank, which is the dimension of the column space.
 */
export function calculateRank(matrix) {
  if (!isSingular(matrix)) {
    return 2;
  }

  if (calculateLargestEntry(matrix) <= getEntryError(matrix)) {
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
  if (isRoundingError(pivot, Math.abs(nextEntry))) {
    return { a: 0, b: 1, c: 0, d: 0 };
  }
  return { a: 1, b: nextEntry / pivot, c: 0, d: 0 };
}

/**
 * Returns the direction of the column space line of a rank 1 matrix.
 */
export function findColumnSpaceDirection(matrix) {
  // Both columns lie on the line, but one of them can be zero. The longer one
  // is also the more exact one.
  const firstSize = Math.abs(matrix.a) + Math.abs(matrix.c);
  const secondSize = Math.abs(matrix.b) + Math.abs(matrix.d);
  if (firstSize < secondSize) {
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
