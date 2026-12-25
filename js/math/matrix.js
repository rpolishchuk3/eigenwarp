// Matrix math with no drawing code, so it can be read and tested alone.
//
// A matrix is stored as { a, b, c, d } and means:
//   [ a  b ]
//   [ c  d ]
// A point or vector is stored as { x, y }.
//
// The result of a multiplication also has an entryError. This is a limit for
// the rounding error in its entries. Typed matrices do not have one.

import { addExactly, dropErrorDigits, isClose, isRoundingError } from "./precision.js";

/**
 * Returns the largest rounding error that an entry of the matrix can have.
 */
export function getEntryError(matrix) {
  return matrix.entryError || 0;
}

/**
 * Returns the largest size of any entry.
 */
export function calculateLargestEntry(matrix) {
  return Math.max(Math.abs(matrix.a), Math.abs(matrix.b), Math.abs(matrix.c), Math.abs(matrix.d));
}

/**
 * Returns true when all entries of two matrices are equal up to rounding.
 */
export function areMatricesClose(first, second) {
  const size = Math.max(calculateLargestEntry(first), calculateLargestEntry(second));
  const error = getEntryError(first) + getEntryError(second);
  return ["a", "b", "c", "d"].every((name) => {
    return isClose(first[name], second[name], size) || Math.abs(first[name] - second[name]) <= error;
  });
}

/**
 * Returns true when both entries off the diagonal are 0.
 */
export function isDiagonalMatrix(matrix) {
  return matrix.b === 0 && matrix.c === 0;
}

/**
 * Returns the matrix that leaves every point where it is.
 */
export function createIdentityMatrix() {
  return { a: 1, b: 0, c: 0, d: 1 };
}

/**
 * Returns the matrix that rotates space counterclockwise around the origin.
 */
export function createRotationMatrix(angleInDegrees) {
  const angleInRadians = (angleInDegrees * Math.PI) / 180;

  return {
    a: Math.cos(angleInRadians),
    b: -Math.sin(angleInRadians),
    c: Math.sin(angleInRadians),
    d: Math.cos(angleInRadians),
  };
}

/**
 * Returns the product left * right.
 * As a transformation, right is applied first and left is applied second.
 */
export function multiplyMatrices(left, right) {
  // The two products of an entry can cancel. Then the rounding error of each
  // one is still there, so keep a limit for it.
  const leftSize = calculateLargestEntry(left);
  const rightSize = calculateLargestEntry(right);
  const error =
    2 * (4 * Number.EPSILON * leftSize * rightSize + getEntryError(left) * rightSize + leftSize * getEntryError(right));

  function calculateEntry(firstProduct, secondProduct) {
    const sum = firstProduct + secondProduct;
    if (Math.abs(sum) <= error) {
      return 0;
    }
    return sum;
  }

  return {
    a: calculateEntry(left.a * right.a, left.b * right.c),
    b: calculateEntry(left.a * right.b, left.b * right.d),
    c: calculateEntry(left.c * right.a, left.d * right.c),
    d: calculateEntry(left.c * right.b, left.d * right.d),
    entryError: error,
  };
}

/**
 * Returns the point where the matrix sends the given point.
 */
export function transformPoint(matrix, point) {
  return {
    x: addExactly(matrix.a * point.x, matrix.b * point.y),
    y: addExactly(matrix.c * point.x, matrix.d * point.y),
  };
}

/**
 * Returns the matrix with its rows and columns swapped.
 */
export function transposeMatrix(matrix) {
  return { a: matrix.a, b: matrix.c, c: matrix.b, d: matrix.d, entryError: getEntryError(matrix) };
}

/**
 * Returns true when the determinant is 0, so that no inverse exists.
 *
 * ad and bc can be equal and still differ in the last digit, as they do for
 * the rows (2/3, 1) and (2, 3). Only a difference that is larger than the
 * rounding error of ad and bc counts. A very small matrix therefore stays
 * invertible, and so does a matrix that is almost singular.
 */
export function isSingular(matrix) {
  const firstProduct = matrix.a * matrix.d;
  const secondProduct = matrix.b * matrix.c;
  const difference = Math.abs(firstProduct - secondProduct);
  if (isRoundingError(difference, Math.abs(firstProduct) + Math.abs(secondProduct))) {
    return true;
  }
  const entrySum = Math.abs(matrix.a) + Math.abs(matrix.b) + Math.abs(matrix.c) + Math.abs(matrix.d);
  return difference <= getEntryError(matrix) * entrySum;
}

/**
 * Returns the inverse matrix, or null when the matrix is singular.
 */
export function invertMatrix(matrix) {
  if (isSingular(matrix)) {
    return null;
  }
  const determinant = calculateDeterminant(matrix);
  return {
    a: matrix.d / determinant,
    b: -matrix.b / determinant,
    c: -matrix.c / determinant,
    d: matrix.a / determinant,
  };
}

/**
 * Returns the determinant, which is the signed area of the unit square
 * after the transformation. It is exactly 0 for a singular matrix.
 */
export function calculateDeterminant(matrix) {
  if (isSingular(matrix)) {
    return 0;
  }
  const firstProduct = matrix.a * matrix.d;
  const secondProduct = matrix.b * matrix.c;
  return dropErrorDigits(firstProduct - secondProduct, Math.abs(firstProduct) + Math.abs(secondProduct));
}

/**
 * Returns the length of the first column, which is the new length of i-hat.
 */
export function calculateFirstColumnLength(matrix) {
  return Math.sqrt(matrix.a * matrix.a + matrix.c * matrix.c);
}

/**
 * Returns the length of the second column, which is the new length of j-hat.
 */
function calculateSecondColumnLength(matrix) {
  return Math.sqrt(matrix.b * matrix.b + matrix.d * matrix.d);
}

/**
 * Returns the direction of the first column in degrees, from 0 up to 360.
 */
export function calculateFirstColumnAngle(matrix) {
  let angle = (Math.atan2(matrix.c, matrix.a) * 180) / Math.PI;
  if (angle < 0) {
    angle = angle + 360;
  }

  // Rounding error can give 359.9999 for an arrow that has not turned.
  if (isClose(angle, 360)) {
    angle = 0;
  }
  return angle;
}

/**
 * Returns true when the two columns are perpendicular and equally long.
 * Such a matrix can change sizes but never angles or shapes.
 */
export function keepsShapes(matrix) {
  const dotProduct = matrix.a * matrix.b + matrix.c * matrix.d;
  const firstLength = calculateFirstColumnLength(matrix);
  const secondLength = calculateSecondColumnLength(matrix);

  return isClose(dotProduct, 0, firstLength * secondLength) && isClose(firstLength, secondLength);
}
