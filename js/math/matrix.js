// Matrix math with no drawing code, so it can be read and tested alone.
//
// A matrix is stored as { a, b, c, d } and means:
//   [ a  b ]
//   [ c  d ]
// A point or vector is stored as { x, y }.

// Values closer than this count as equal, because decimals are not exact.
const TOLERANCE = 0.000001;

/**
 * Returns true when two numbers are equal up to rounding error.
 */
export function isClose(first, second) {
  return Math.abs(first - second) < TOLERANCE;
}

/**
 * Returns true when all entries of two matrices are equal up to rounding.
 */
export function areMatricesClose(first, second) {
  return (
    isClose(first.a, second.a) &&
    isClose(first.b, second.b) &&
    isClose(first.c, second.c) &&
    isClose(first.d, second.d)
  );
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
  return {
    a: left.a * right.a + left.b * right.c,
    b: left.a * right.b + left.b * right.d,
    c: left.c * right.a + left.d * right.c,
    d: left.c * right.b + left.d * right.d,
  };
}

/**
 * Returns the point where the matrix sends the given point.
 */
export function transformPoint(matrix, point) {
  return {
    x: matrix.a * point.x + matrix.b * point.y,
    y: matrix.c * point.x + matrix.d * point.y,
  };
}

/**
 * Returns the matrix with its rows and columns swapped.
 */
export function transposeMatrix(matrix) {
  return { a: matrix.a, b: matrix.c, c: matrix.b, d: matrix.d };
}

/**
 * Returns the inverse matrix, or null when the determinant is zero.
 */
export function invertMatrix(matrix) {
  const determinant = calculateDeterminant(matrix);
  if (isClose(determinant, 0)) {
    return null;
  }
  return {
    a: matrix.d / determinant,
    b: -matrix.b / determinant,
    c: -matrix.c / determinant,
    d: matrix.a / determinant,
  };
}

/**
 * Returns the determinant, which is the signed area of the unit square
 * after the transformation.
 */
export function calculateDeterminant(matrix) {
  return matrix.a * matrix.d - matrix.b * matrix.c;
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

  return isClose(dotProduct, 0) && isClose(firstLength, secondLength);
}
