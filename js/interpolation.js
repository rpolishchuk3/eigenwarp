// Finds the matrices between the identity I and a matrix A, for the animation.

import {
  calculateDeterminant,
  calculateFirstColumnAngle,
  calculateFirstColumnLength,
  createRotationMatrix,
  keepsShapes,
} from "./matrix.js";

/**
 * Returns the number that is the fraction t of the way from start to end.
 */
function interpolateNumber(start, end, t) {
  return (1 - t) * start + t * end;
}

/**
 * Returns (1 - t)I + tA, which moves every point along a straight line.
 */
function interpolateStraight(matrix, t) {
  return {
    a: interpolateNumber(1, matrix.a, t),
    b: interpolateNumber(0, matrix.b, t),
    c: interpolateNumber(0, matrix.c, t),
    d: interpolateNumber(1, matrix.d, t),
  };
}

/**
 * Turns and scales space evenly, so that shapes stay the same on the way.
 */
function interpolateTurn(matrix, t) {
  // Take the shorter way around, for example -90 degrees instead of 270.
  let angle = calculateFirstColumnAngle(matrix);
  if (angle > 180) {
    angle = angle - 360;
  }

  const scale = interpolateNumber(1, calculateFirstColumnLength(matrix), t);
  const rotation = createRotationMatrix(angle * t);
  return {
    a: rotation.a * scale,
    b: rotation.b * scale,
    c: rotation.c * scale,
    d: rotation.d * scale,
  };
}

/**
 * Returns the matrix at time t, where t = 0 gives I and t = 1 gives A.
 */
export function interpolateFromIdentity(matrix, t) {
  // Return the exact matrix at the end, without any rounding error.
  if (t === 1) {
    return matrix;
  }

  // On straight lines a rotation would shrink space on the way. A half turn
  // would even squash it to a point. So rotations follow a circle instead.
  if (keepsShapes(matrix) && calculateDeterminant(matrix) > 0) {
    return interpolateTurn(matrix, t);
  }
  return interpolateStraight(matrix, t);
}
