// How exact the numbers are, and when a difference is only rounding error.
//
// JavaScript stores about 16 digits. Every calculation can change the last
// one. A fixed limit such as 0.000001 would be wrong here: it is far too large
// for a matrix with entries near 0.0001. So every limit in this file grows
// and shrinks with the numbers that went into the calculation.

// The relative error allowed for a result after a few rounded steps.
export const RELATIVE_ERROR = 64 * Number.EPSILON;

/**
 * Returns true when a sum is only rounding error. size is the sum of the
 * sizes of its terms, before they cancelled each other.
 */
export function isRoundingError(sum, size) {
  return Math.abs(sum) <= RELATIVE_ERROR * size;
}

/**
 * Returns first + second, or exactly 0 when only rounding error is left.
 */
export function addExactly(first, second) {
  const sum = first + second;
  if (isRoundingError(sum, Math.abs(first) + Math.abs(second))) {
    return 0;
  }
  return sum;
}

/**
 * Rounds away the digits of a sum that can only be rounding error. For
 * example, 1 * 1.001 - 1 gives 0.0009999999999998899, and this returns 0.001.
 * size is the sum of the sizes of the terms.
 */
export function dropErrorDigits(sum, size) {
  const decimals = -Math.floor(Math.log10(RELATIVE_ERROR * size));
  if (sum === 0 || decimals < 0 || decimals > 100) {
    return sum;
  }
  return Number(sum.toFixed(decimals));
}

/**
 * Returns true when two numbers agree up to rounding. To compare with 0, pass
 * the size of the numbers that were used to calculate the first one.
 */
export function isClose(first, second, size = Math.max(Math.abs(first), Math.abs(second))) {
  const ALLOWED_DIFFERENCE = 1e-12;
  return Math.abs(first - second) <= ALLOWED_DIFFERENCE * size;
}
