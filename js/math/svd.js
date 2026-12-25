// Symmetric eigenvectors and the singular value decomposition of 2x2 matrices.

import { calculateDeterminant, calculateLargestEntry, transformPoint } from "./matrix.js";
import { addExactly } from "./precision.js";

/**
 * Diagonalizes a symmetric matrix by a rotation.
 * The first value is the larger one, and vectors[0] is its unit eigenvector.
 */
export function diagonalizeSymmetric(matrix) {
  // This angle makes the off-diagonal entry of Q^T A Q equal to zero.
  const difference = addExactly(matrix.a, -matrix.d);
  const angle = Math.atan2(2 * matrix.b, difference) / 2;
  const center = addExactly(matrix.a, matrix.d) / 2;
  const radius = Math.sqrt((difference * difference) / 4 + matrix.b * matrix.b);

  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return {
    values: [addExactly(center, radius), addExactly(center, -radius)],
    vectors: [
      { x: cosine, y: sine },
      { x: -sine, y: cosine },
    ],
    rotation: { a: cosine, b: -sine, c: sine, d: cosine },
  };
}

/**
 * Returns A^T A for a matrix whose largest entry has size 1.
 */
function createGramMatrix(matrix) {
  const mixed = addExactly(matrix.a * matrix.b, matrix.c * matrix.d);
  return {
    a: matrix.a * matrix.a + matrix.c * matrix.c,
    b: mixed,
    c: mixed,
    d: matrix.b * matrix.b + matrix.d * matrix.d,
  };
}

/**
 * Returns U, the two singular values and V, with A = U S V^T.
 *
 * V is a rotation. The second column of U is the first one turned by 90
 * degrees, so U is orthogonal for every matrix, also for a singular one.
 */
export function calculateSvd(matrix) {
  const size = calculateLargestEntry(matrix);
  if (size === 0) {
    const identity = { a: 1, b: 0, c: 0, d: 1 };
    return { u: identity, singularValues: [0, 0], v: identity };
  }

  // Divide by the largest entry first, so that squares stay in a safe range.
  const scaled = {
    a: matrix.a / size,
    b: matrix.b / size,
    c: matrix.c / size,
    d: matrix.d / size,
    entryError: (matrix.entryError || 0) / size,
  };
  const { vectors, rotation } = diagonalizeSymmetric(createGramMatrix(scaled));

  // The first singular value is the length of A v for the first column of V.
  const image = transformPoint(scaled, vectors[0]);
  const largest = Math.sqrt(image.x * image.x + image.y * image.y);
  const firstColumn = { x: image.x / largest, y: image.y / largest };

  // Both singular values multiply to |det(A)|. This keeps the small one exact
  // for matrices that are almost singular.
  const determinant = calculateDeterminant(scaled);
  const smallest = Math.min(Math.abs(determinant) / largest, largest);

  // A negative determinant flips space, so the second column turns right.
  let turn = 1;
  if (determinant < 0) {
    turn = -1;
  }
  return {
    u: { a: firstColumn.x, b: -turn * firstColumn.y, c: firstColumn.y, d: turn * firstColumn.x },
    singularValues: [largest * size, smallest * size],
    v: rotation,
  };
}
