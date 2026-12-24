// Finds the matrices between two matrices, for the animations.

import {
  calculateDeterminant,
  calculateFirstColumnAngle,
  calculateFirstColumnLength,
  createRotationMatrix,
  invertMatrix,
  keepsShapes,
  multiplyMatrices,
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

/**
 * Returns the matrix part of the way from one matrix to another. When the
 * change between them is a rotation, it turns instead of cutting across.
 */
export function interpolateMatrices(start, end, t) {
  // Return the exact matrix at the end, without any rounding error.
  if (t === 1) {
    return end;
  }

  const inverse = invertMatrix(start);
  if (inverse !== null) {
    const change = multiplyMatrices(end, inverse);
    if (keepsShapes(change) && calculateDeterminant(change) > 0) {
      return multiplyMatrices(interpolateFromIdentity(change, t), start);
    }
  }
  return {
    a: interpolateNumber(start.a, end.a, t),
    b: interpolateNumber(start.b, end.b, t),
    c: interpolateNumber(start.c, end.c, t),
    d: interpolateNumber(start.d, end.d, t),
  };
}
