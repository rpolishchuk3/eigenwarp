// Eigenvalues and eigenvectors of a 2x2 matrix.

import { calculateDeterminant, calculateLargestEntry, getEntryError } from "./matrix.js";
import { addExactly, RELATIVE_ERROR } from "./precision.js";

/**
 * Returns a direction that the matrix only stretches, by the eigenvalue.
 * It solves (A - eigenvalue * I)v = 0, where v is the eigenvector.
 */
function findEigenvector(matrix, eigenvalue) {
  // Each row of A - eigenvalue * I is perpendicular to the eigenvector.
  // Turning a row by 90 degrees therefore gives the eigenvector itself.
  const fromFirstRow = { x: matrix.b, y: addExactly(eigenvalue, -matrix.a) };
  const fromSecondRow = { x: addExactly(eigenvalue, -matrix.d), y: matrix.c };

  // One of the rows can be zero, so use the longer of the two results.
  const firstLength = Math.sqrt(fromFirstRow.x * fromFirstRow.x + fromFirstRow.y * fromFirstRow.y);
  const secondLength = Math.sqrt(fromSecondRow.x * fromSecondRow.x + fromSecondRow.y * fromSecondRow.y);
  if (firstLength >= secondLength) {
    return { x: fromFirstRow.x / firstLength, y: fromFirstRow.y / firstLength };
  }
  return { x: fromSecondRow.x / secondLength, y: fromSecondRow.y / secondLength };
}

/**
 * Returns trace² - 4 * determinant, or exactly 0 when only rounding error is
 * left. It uses the equal form (a - d)² + 4bc, where less can cancel.
 */
function calculateDiscriminant(matrix) {
  const difference = addExactly(matrix.a, -matrix.d);
  const product = 4 * matrix.b * matrix.c;
  const discriminant = difference * difference + product;

  // a - d is only as exact as a and d are. That error reaches the square too.
  const diagonalSize = Math.abs(matrix.a) + Math.abs(matrix.d);
  const size = difference * difference + Math.abs(product) + Math.abs(difference) * diagonalSize;
  const error = RELATIVE_ERROR * size + 8 * getEntryError(matrix) * calculateLargestEntry(matrix);
  if (Math.abs(discriminant) <= error) {
    return 0;
  }
  return discriminant;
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
  const trace = addExactly(matrix.a, matrix.d);
  const determinant = calculateDeterminant(matrix);
  const discriminant = calculateDiscriminant(matrix);
  const center = trace / 2;
  const result = { trace, determinant, discriminant };

  if (discriminant === 0) {
    if (matrix.b === 0 && matrix.c === 0) {
      return { ...result, type: "scalar", values: [center], vectors: [] };
    }
    return { ...result, type: "defective", values: [center], vectors: [findEigenvector(matrix, center)] };
  }

  if (discriminant < 0) {
    const imaginaryPart = Math.sqrt(-discriminant) / 2;
    return { ...result, type: "complex", realPart: center, imaginaryPart, values: [], vectors: [] };
  }

  // The eigenvalue farther from 0 is a sum without cancelling. The product of
  // both is the determinant, so a division gives the other one exactly enough.
  const offset = Math.sqrt(discriminant) / 2;
  let values = [offset, -offset];
  if (trace > 0) {
    values = [center + offset, determinant / (center + offset)];
  } else if (trace < 0) {
    values = [determinant / (center - offset), center - offset];
  }
  const vectors = [findEigenvector(matrix, values[0]), findEigenvector(matrix, values[1])];
  return { ...result, type: "distinct", values, vectors };
}
