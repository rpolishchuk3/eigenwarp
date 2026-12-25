// Projections, Gram-Schmidt and least squares in the plane.

import { invertMatrix, transformPoint } from "./matrix.js";
import { calculateDotProduct, calculateLength, scaleVector, subtractVectors } from "./vector.js";

/**
 * Returns the closest point to the given one on the line through the origin.
 */
export function projectOntoLine(point, direction) {
  const factor = calculateDotProduct(point, direction) / calculateDotProduct(direction, direction);
  return scaleVector(direction, factor);
}

/**
 * Returns every vector of Gram-Schmidt for two independent vectors.
 */
export function orthogonalize(first, second) {
  const firstUnit = scaleVector(first, 1 / calculateLength(first));
  const overlap = calculateDotProduct(firstUnit, second);
  const projection = scaleVector(firstUnit, overlap);
  const remainder = subtractVectors(second, projection);
  const secondUnit = scaleVector(remainder, 1 / calculateLength(remainder));
  return { firstUnit, overlap, projection, remainder, secondUnit };
}

/**
 * Finds the line y = intercept + slope * x with the smallest sum of squared
 * vertical errors. The rows of A are (1, x), and b holds the y values.
 */
export function fitLine(points) {
  let sumX = 0;
  let sumY = 0;
  let sumXX = 0;
  let sumXY = 0;
  for (const point of points) {
    sumX = sumX + point.x;
    sumY = sumY + point.y;
    sumXX = sumXX + point.x * point.x;
    sumXY = sumXY + point.x * point.y;
  }

  const normalMatrix = { a: points.length, b: sumX, c: sumX, d: sumXX };
  const rightSide = { x: sumY, y: sumXY };
  const inverse = invertMatrix(normalMatrix);
  if (inverse === null) {
    return { normalMatrix, rightSide, line: null };
  }
  const solution = transformPoint(inverse, rightSide);
  return { normalMatrix, rightSide, line: { intercept: solution.x, slope: solution.y } };
}
