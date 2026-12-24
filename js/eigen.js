// Eigenvalues and eigenvectors of a 2x2 matrix.

import { calculateDeterminant, isClose } from "./matrix.js";

/**
 * Returns a direction that the matrix only stretches, by the eigenvalue.
 * It solves (A - eigenvalue * I)v = 0, where v is the eigenvector.
 */
function findEigenvector(matrix, eigenvalue) {
  // Each row of A - eigenvalue * I is perpendicular to the eigenvector.
  // Turning a row by 90 degrees therefore gives the eigenvector itself.
  const fromFirstRow = { x: matrix.b, y: eigenvalue - matrix.a };
  const fromSecondRow = { x: eigenvalue - matrix.d, y: matrix.c };

  // One of the rows can be zero, so use the longer of the two results.
  const firstLength = Math.sqrt(fromFirstRow.x * fromFirstRow.x + fromFirstRow.y * fromFirstRow.y);
  const secondLength = Math.sqrt(fromSecondRow.x * fromSecondRow.x + fromSecondRow.y * fromSecondRow.y);
  if (firstLength >= secondLength) {
    return { x: fromFirstRow.x / firstLength, y: fromFirstRow.y / firstLength };
  }
  return { x: fromSecondRow.x / secondLength, y: fromSecondRow.y / secondLength };
}

/**
 * Solves the characteristic equation λ² - trace * λ + determinant = 0.
 *
 * The type of the result is one of:
 *   "distinct"   two real eigenvalues, each with its own eigenvector line
 *   "scalar"     one eigenvalue, and every direction is an eigenvector
 *   "defective"  one eigenvalue with only one eigenvector line
 *   "complex"    two complex eigenvalues and no real eigenvectors
 */
export function calculateEigen(matrix) {
  const trace = matrix.a + matrix.d;
  const determinant = calculateDeterminant(matrix);
  const discriminant = trace * trace - 4 * determinant;
  const center = trace / 2;

  if (isClose(discriminant, 0)) {
    if (isClose(matrix.b, 0) && isClose(matrix.c, 0)) {
      return { type: "scalar", trace, determinant, values: [center], vectors: [] };
    }
    const vector = findEigenvector(matrix, center);
    return { type: "defective", trace, determinant, values: [center], vectors: [vector] };
  }

  if (discriminant < 0) {
    const imaginaryPart = Math.sqrt(-discriminant) / 2;
    return { type: "complex", trace, determinant, realPart: center, imaginaryPart, values: [], vectors: [] };
  }

  const offset = Math.sqrt(discriminant) / 2;
  const values = [center + offset, center - offset];
  const vectors = [findEigenvector(matrix, values[0]), findEigenvector(matrix, values[1])];
  return { type: "distinct", trace, determinant, values, vectors };
}
