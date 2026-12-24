// Matrix math with no drawing code, so it can be read and tested alone.
//
// A matrix is stored as { a, b, c, d } and means:
//   [ a  b ]
//   [ c  d ]
// A point or vector is stored as { x, y }.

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
 * Returns the determinant, which is the signed area of the unit square
 * after the transformation.
 */
export function calculateDeterminant(matrix) {
  return matrix.a * matrix.d - matrix.b * matrix.c;
}
