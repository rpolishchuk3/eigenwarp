// Random numbers, choices and small matrices for the practice problems.

export function randomInteger(minimum, maximum) {
  return minimum + Math.floor(Math.random() * (maximum - minimum + 1));
}

/**
 * Returns a random whole number that is not zero.
 */
export function randomNonzero(minimum, maximum) {
  let value = 0;
  while (value === 0) {
    value = randomInteger(minimum, maximum);
  }
  return value;
}

export function pick(list) {
  return list[randomInteger(0, list.length - 1)];
}

/**
 * Returns the list in a random order, which can also be the old order.
 */
export function shuffle(list) {
  const shuffled = [...list];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = randomInteger(0, index);
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

export function randomVector(size, minimum, maximum) {
  return Array.from({ length: size }, () => randomInteger(minimum, maximum));
}

/**
 * Returns a 2x2 matrix of whole numbers with determinant 1 or -1. Its inverse
 * has only whole numbers too.
 */
export function randomUnimodular() {
  const upper = randomNonzero(-2, 2);
  const lower = randomNonzero(-2, 2);
  const matrix = [
    [1 + upper * lower, upper],
    [lower, 1],
  ];
  if (Math.random() < 0.5) {
    return matrix.map((row) => [row[1], row[0]]);
  }
  return matrix;
}

/**
 * Calls create until the result passes the test.
 */
export function createUntil(create, isGood) {
  let result = create();
  while (!isGood(result)) {
    result = create();
  }
  return result;
}

/**
 * Returns a lower triangular matrix with ones on its diagonal. Multiplying by
 * it hides a matrix behind row operations without changing its rank.
 */
export function randomLowerMatrix() {
  return [
    [1, 0, 0],
    [randomInteger(-2, 2), 1, 0],
    [randomInteger(-2, 2), randomInteger(-2, 2), 1],
  ];
}
