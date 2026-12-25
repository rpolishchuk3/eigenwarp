// Reads the numbers that people type.

import { convertFractionToNumber, createFraction, divideFractions } from "./fraction.js";

// Larger and smaller powers of ten would only make huge fractions.
const LARGEST_EXPONENT = 12;

const DECIMAL_PATTERN = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d{1,3}))?$/i;

// Text that can still become a number, such as "-", "1/", "2e" or "2e-".
const UNFINISHED_PATTERN = /^[+-]?(\d*\.?\d*(e[+-]?)?)?(\/[+-]?(\d*\.?\d*(e[+-]?)?)?)?$/i;

export const NUMBER_FORMATS = "Use a number such as 2, -0.25, 3/4 or 1.5e-3.";

/**
 * Reads one decimal, with or without a power of ten. Returns a fraction, or
 * null if the text is not a decimal.
 */
function parseDecimal(text) {
  const match = text.match(DECIMAL_PATTERN);
  if (match === null) {
    return null;
  }
  const [, sign, wholeDigits, decimalDigits = "", exponentText = "0"] = match;
  if (wholeDigits + decimalDigits === "" || Math.abs(Number(exponentText)) > LARGEST_EXPONENT) {
    return null;
  }

  // For example, 1.25 is 125 / 100.
  let top = BigInt(wholeDigits + decimalDigits);
  if (sign === "-") {
    top = -top;
  }
  const exponent = Number(exponentText) - decimalDigits.length;
  if (exponent < 0) {
    return createFraction(top, 10n ** BigInt(-exponent));
  }
  return createFraction(top * 10n ** BigInt(exponent));
}

/**
 * Explains what is wrong with a text that is not a number.
 */
function explainProblem(text) {
  if (text === "") {
    return "This box is empty.";
  }
  if (/^[+-]?\d*,\d+$/.test(text)) {
    return "Write decimals with a point, such as " + text.replace(",", ".") + ".";
  }
  if (/\/[+-]?0*\.?0*$/.test(text) && /\/.*0/.test(text)) {
    return "Dividing by 0 is not possible.";
  }
  if (/sqrt|√|pi|π/i.test(text)) {
    return "Roots and π are not supported. Type a decimal, such as 1.41421 for the root of 2.";
  }
  return "“" + text + "” is not a number that can be read here. " + NUMBER_FORMATS;
}

/**
 * Reads text such as "3", "-0.25", "2/3" or "1.5e-3".
 *
 * Returns { value, fraction } for a number. Otherwise it returns { problem,
 * isUnfinished } with a sentence for the student.
 */
export function readNumber(typedText) {
  // Phones and copied formulas can use the longer minus sign.
  const text = typedText.trim().replaceAll("\u2212", "-");
  const parts = text.split("/");
  const failure = { problem: explainProblem(text), isUnfinished: UNFINISHED_PATTERN.test(text) };
  if (parts.length > 2) {
    return failure;
  }

  const numbers = parts.map((part) => parseDecimal(part.trim()));
  if (numbers.includes(null)) {
    return failure;
  }
  if (numbers.length === 1) {
    // For a long decimal, Number rounds once, but a division rounds again.
    return { value: Number(text), fraction: numbers[0] };
  }
  if (numbers[1].top === 0n) {
    return failure;
  }
  const fraction = divideFractions(numbers[0], numbers[1]);
  return { value: convertFractionToNumber(fraction), fraction: fraction };
}

/**
 * Returns how many digits a typed number has, without zeros at the start.
 * Returns 0 for a fraction, because a fraction is always exact.
 */
export function countTypedDigits(typedText) {
  if (typedText.includes("/")) {
    return 0;
  }
  const [digits] = typedText.trim().toLowerCase().split("e");
  return digits.replace(/[^\d]/g, "").replace(/^0+/, "").replace(/0+$/, "").length;
}
