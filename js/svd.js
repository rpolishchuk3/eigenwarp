// Symmetric eigenvectors and the singular value decomposition of 2x2 matrices.

import { createRotationMatrix, isClose, multiplyMatrices, transformPoint, transposeMatrix } from "./matrix.js";

/**
 * Diagonalizes a symmetric matrix by a rotation.
 * The first value is the larger one, and vectors[0] is its unit eigenvector.
 */
export function diagonalizeSymmetric(matrix) {
  // This angle makes the off-diagonal entry of Q^T A Q equal to zero.
  const angle = Math.atan2(2 * matrix.b, matrix.a - matrix.d) / 2;
  const center = (matrix.a + matrix.d) / 2;
  const halfDifference = (matrix.a - matrix.d) / 2;
  const radius = Math.sqrt(halfDifference * halfDifference + matrix.b * matrix.b);

  return {
    values: [center + radius, center - radius],
    vectors: [
      { x: Math.cos(angle), y: Math.sin(angle) },
      { x: -Math.sin(angle), y: Math.cos(angle) },
    ],
    rotation: createRotationMatrix((angle * 180) / Math.PI),
  };
}

/**
 * Returns the vector turned by 90 degrees counterclockwise.
 */
function turnLeft(vector) {
  return { x: -vector.y, y: vector.x };
}

/**
 * Returns U, the two singular values and V, with A = U S V^T.
 */
export function calculateSvd(matrix) {
  // The columns of V are the eigenvectors of A^T A.
  const { values, vectors, rotation } = diagonalizeSymmetric(multiplyMatrices(transposeMatrix(matrix), matrix));

  // Rounding can make a zero eigenvalue slightly negative.
  const singularValues = values.map((value) => Math.sqrt(Math.max(value, 0)));

  // Each column of U is A v divided by its singular value.
  let firstColumn = { x: 1, y: 0 };
  if (!isClose(singularValues[0], 0)) {
    const image = transformPoint(matrix, vectors[0]);
    firstColumn = { x: image.x / singularValues[0], y: image.y / singularValues[0] };
  }

  // With a zero singular value, any perpendicular unit vector works.
  let secondColumn = turnLeft(firstColumn);
  if (!isClose(singularValues[1], 0)) {
    const image = transformPoint(matrix, vectors[1]);
    secondColumn = { x: image.x / singularValues[1], y: image.y / singularValues[1] };
  }

  return {
    u: { a: firstColumn.x, b: secondColumn.x, c: firstColumn.y, d: secondColumn.y },
    singularValues: singularValues,
    v: rotation,
  };
}
