// Exact fractions, so that row reduction never rounds.
// A fraction is stored as { top, bottom } with whole BigInt numbers, a
// positive bottom, and no common factor.

function greatestCommonDivisor(first, second) {
  let larger = first;
  let smaller = second;
  if (larger < 0n) {
    larger = -larger;
  }
  if (smaller < 0n) {
    smaller = -smaller;
  }

  // Euclid's algorithm: replace the pair by (smaller, remainder) until 0.
  while (smaller !== 0n) {
    const remainder = larger % smaller;
    larger = smaller;
    smaller = remainder;
  }
  return larger;
}

/**
 * Creates a fraction in lowest terms. The bottom must not be zero.
 */
export function createFraction(top, bottom = 1n) {
  let divisor = greatestCommonDivisor(top, bottom);

  // Dividing by a negative number moves the minus sign to the top.
  if (bottom < 0n) {
    divisor = -divisor;
  }
  return { top: top / divisor, bottom: bottom / divisor };
}

export function addFractions(first, second) {
  return createFraction(first.top * second.bottom + second.top * first.bottom, first.bottom * second.bottom);
}

export function multiplyFractions(first, second) {
  return createFraction(first.top * second.top, first.bottom * second.bottom);
}

export function divideFractions(first, second) {
  return createFraction(first.top * second.bottom, first.bottom * second.top);
}

export function negateFraction(fraction) {
  return { top: -fraction.top, bottom: fraction.bottom };
}

export function isZeroFraction(fraction) {
  return fraction.top === 0n;
}

/**
 * Reads text such as "3", "-0.25" or "2/3". Returns null if it is not a number.
 */
export function parseFraction(text) {
  const match = text.trim().match(/^([+-]?)(\d*)(?:\.(\d*))?(?:\/(\d+))?$/);
  if (match === null) {
    return null;
  }

  const [, sign, wholeDigits, decimalDigits = "", bottomDigits = "1"] = match;
  if (wholeDigits + decimalDigits === "" || BigInt(bottomDigits) === 0n) {
    return null;
  }

  // For example, 1.25 is 125 / 100.
  let top = BigInt(wholeDigits + decimalDigits);
  if (sign === "-") {
    top = -top;
  }
  const bottom = 10n ** BigInt(decimalDigits.length) * BigInt(bottomDigits);
  return createFraction(top, bottom);
}

/**
 * Returns a fraction as text, such as "2/3" or "4".
 */
export function formatFraction(fraction) {
  if (fraction.bottom === 1n) {
    return String(fraction.top);
  }
  return fraction.top + "/" + fraction.bottom;
}

/**
 * Returns a fraction as LaTeX, such as "\\tfrac{2}{3}".
 */
export function createFractionLatex(fraction) {
  if (fraction.bottom === 1n) {
    return String(fraction.top);
  }
  if (fraction.top < 0n) {
    return "-\\tfrac{" + -fraction.top + "}{" + fraction.bottom + "}";
  }
  return "\\tfrac{" + fraction.top + "}{" + fraction.bottom + "}";
}

export function convertFractionToNumber(fraction) {
  return Number(fraction.top) / Number(fraction.bottom);
}

/**
 * Finds a simple fraction equal to a decimal number.
 * Returns null when there is none, for example for the square root of 2.
 */
export function findSimpleFraction(value) {
  const LARGEST_BOTTOM = 200;
  for (let bottom = 1; bottom <= LARGEST_BOTTOM; bottom++) {
    const top = Math.round(value * bottom);
    if (Math.abs(top / bottom - value) < 1e-9) {
      return createFraction(BigInt(top), BigInt(bottom));
    }
  }
  return null;
}
