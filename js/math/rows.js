// Math for vectors and matrices of any size.
//
// Here a vector is a list of numbers and a matrix is a list of rows. The
// other files in this folder use { x, y } and { a, b, c, d } for the plane.

export function isEqual(first, second) {
  return Math.abs(first - second) < 0.000001;
}

export function dot(first, second) {
  return first.reduce((sum, entry, index) => sum + entry * second[index], 0);
}

export function cross(u, v) {
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
}

/**
 * Returns first + factor * second.
 */
export function addMultiple(first, factor, second) {
  return first.map((entry, index) => entry + factor * second[index]);
}

export function areVectorsEqual(first, second) {
  return first.every((entry, index) => isEqual(entry, second[index]));
}

export function isZeroVector(vector) {
  return vector.every((entry) => isEqual(entry, 0));
}

/**
 * Returns true when first is a multiple of second and neither is zero.
 */
export function isMultiple(first, second) {
  if (isZeroVector(first) || isZeroVector(second)) {
    return false;
  }
  const factor = dot(first, second) / dot(second, second);
  return areVectorsEqual(first, second.map((entry) => entry * factor));
}

export function getColumn(matrix, index) {
  return matrix.map((row) => row[index]);
}

export function transpose(matrix) {
  return matrix[0].map((_entry, index) => getColumn(matrix, index));
}

export function multiply(left, right) {
  return left.map((row) => right[0].map((_entry, index) => dot(row, getColumn(right, index))));
}

export function apply(matrix, vector) {
  return matrix.map((row) => dot(row, vector));
}

export function areMatricesEqual(first, second) {
  return first.every((row, index) => areVectorsEqual(row, second[index]));
}

export function determinant2(matrix) {
  return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
}

export function inverse2(matrix) {
  const [[a, b], [c, d]] = matrix;
  const determinant = determinant2(matrix);
  return [
    [d / determinant, -b / determinant],
    [-c / determinant, a / determinant],
  ];
}

/**
 * Returns the largest size of any entry.
 */
export function findLargestEntry(matrix) {
  return Math.max(...matrix.flat().map(Math.abs));
}
