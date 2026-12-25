// Small helpers for vectors stored as { x, y }.

import { isSingular } from "./matrix.js";
import { isClose } from "./precision.js";

export function addVectors(first, second) {
  return { x: first.x + second.x, y: first.y + second.y };
}

export function subtractVectors(first, second) {
  return { x: first.x - second.x, y: first.y - second.y };
}

export function scaleVector(vector, factor) {
  return { x: vector.x * factor, y: vector.y * factor };
}

/**
 * Returns the point part of the way from one point to another.
 */
export function interpolateVectors(start, end, t) {
  return { x: start.x + t * (end.x - start.x), y: start.y + t * (end.y - start.y) };
}

export function calculateDotProduct(first, second) {
  return first.x * second.x + first.y * second.y;
}

export function calculateLength(vector) {
  return Math.sqrt(vector.x * vector.x + vector.y * vector.y);
}

/**
 * Returns the signed area of the parallelogram between two vectors.
 * It is zero exactly when they lie on one line.
 */
export function calculateCrossProduct(first, second) {
  return first.x * second.y - first.y * second.x;
}

export function isZeroVector(vector) {
  return vector.x === 0 && vector.y === 0;
}

/**
 * Returns true when two points are the same up to rounding.
 */
export function arePointsClose(first, second) {
  const size = Math.max(Math.abs(first.x), Math.abs(first.y), Math.abs(second.x), Math.abs(second.y));
  return isClose(first.x, second.x, size) && isClose(first.y, second.y, size);
}

/**
 * Returns true when two vectors lie on one line through the origin.
 */
export function areDependent(first, second) {
  return isSingular({ a: first.x, b: second.x, c: first.y, d: second.y });
}
