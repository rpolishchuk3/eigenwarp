// Solving Ax = b for 2x2 matrices, including the singular ones.

import { invertMatrix, isClose, transformPoint } from "./matrix.js";
import { calculateRank, findColumnSpaceDirection, findNullSpaceDirection } from "./subspaces.js";
import { addVectors, calculateDotProduct, calculateLength, scaleVector, subtractVectors } from "./vector.js";

/**
 * Returns the closest point to the given one on the line through the origin.
 */
function projectOntoLine(point, direction) {
  const factor = calculateDotProduct(point, direction) / calculateDotProduct(direction, direction);
  return scaleVector(direction, factor);
}

/**
 * Returns the point closest to the given one that A can reach.
 */
export function findClosestImage(matrix, point) {
  const rank = calculateRank(matrix);
  if (rank === 2) {
    return point;
  }
  if (rank === 0) {
    return { x: 0, y: 0 };
  }
  return projectOntoLine(point, findColumnSpaceDirection(matrix));
}

/**
 * Returns an x with Ax = image. The image must be in the column space.
 *
 * With rank 1 there is a whole line of them. This one has the same part along
 * the null space as startVector, so x never jumps while Ax is dragged.
 */
export function findPreimage(matrix, image, startVector) {
  const inverse = invertMatrix(matrix);
  if (inverse !== null) {
    return transformPoint(inverse, image);
  }
  if (calculateRank(matrix) === 0) {
    return startVector;
  }

  // The row direction is perpendicular to the null space. A sends it to a
  // nonzero vector on the column line, so some multiple of it hits the image.
  const nullDirection = findNullSpaceDirection(matrix);
  const rowDirection = { x: nullDirection.y, y: -nullDirection.x };
  const rowImage = transformPoint(matrix, rowDirection);
  const factor = calculateDotProduct(image, rowImage) / calculateDotProduct(rowImage, rowImage);
  return addVectors(scaleVector(rowDirection, factor), projectOntoLine(startVector, nullDirection));
}

/**
 * Solves Ax = b. The type is "unique", "line", "plane" or "none".
 * With type "none", closest is the reachable point nearest to b.
 */
export function solveSystem(matrix, target) {
  const closest = findClosestImage(matrix, target);
  if (!isClose(calculateLength(subtractVectors(target, closest)), 0)) {
    return { type: "none", closest: closest };
  }

  const solution = findPreimage(matrix, target, { x: 0, y: 0 });
  const types = ["plane", "line", "unique"];
  return { type: types[calculateRank(matrix)], solution: solution };
}

/**
 * Changes A as little as possible so that it sends x to the image.
 *
 * It adds (image - Ax) times x^T, divided by the squared length of x. This is
 * the smallest change by the sum of squared entries.
 */
export function steerMatrix(matrix, vector, image) {
  const lengthSquared = calculateDotProduct(vector, vector);
  const missing = subtractVectors(image, transformPoint(matrix, vector));
  return {
    a: matrix.a + (missing.x * vector.x) / lengthSquared,
    b: matrix.b + (missing.x * vector.y) / lengthSquared,
    c: matrix.c + (missing.y * vector.x) / lengthSquared,
    d: matrix.d + (missing.y * vector.y) / lengthSquared,
  };
}
