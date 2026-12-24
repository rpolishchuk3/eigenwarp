// Small helpers for vectors stored as { x, y }.

export function addVectors(first, second) {
  return { x: first.x + second.x, y: first.y + second.y };
}

export function subtractVectors(first, second) {
  return { x: first.x - second.x, y: first.y - second.y };
}

export function scaleVector(vector, factor) {
  return { x: vector.x * factor, y: vector.y * factor };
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
