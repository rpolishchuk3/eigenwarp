// Describes in plain words what a matrix does to space.
// Formulas inside the sentences are LaTeX between $ signs.

import { formatNumber } from "./math-text.js";
import {
  calculateDeterminant,
  calculateFirstColumnAngle,
  calculateFirstColumnLength,
  isClose,
  keepsShapes,
  multiplyMatrices,
} from "./matrix.js";

const I_HAT = "$\\hat{\\imath}$";
const J_HAT = "$\\hat{\\jmath}$";

/**
 * Returns true when all four entries of two matrices are equal.
 */
function areMatricesClose(first, second) {
  return (
    isClose(first.a, second.a) &&
    isClose(first.b, second.b) &&
    isClose(first.c, second.c) &&
    isClose(first.d, second.d)
  );
}

/**
 * Returns the sentence that explains the determinant as a change in area.
 */
function describeArea(determinant) {
  const area = Math.abs(determinant);

  if (isClose(area, 1)) {
    return "Areas stay the same size.";
  }
  if (area < 0.01) {
    return "Every area is multiplied by less than 0.01, so space is almost flat.";
  }
  return "Every area is multiplied by " + formatNumber(area) + ".";
}

/**
 * Returns the sentence that explains the sign of the determinant.
 */
function describeOrientation(determinant) {
  if (determinant < 0) {
    return "Space is flipped over, so $\\det(A) < 0$.";
  }
  return "Space is not flipped over, so $\\det(A) > 0$.";
}

/**
 * Returns a one sentence summary and a list of details about the matrix.
 */
export function describeMatrix(matrix) {
  const determinant = calculateDeterminant(matrix);

  if (isClose(determinant, 0)) {
    return describeCollapse(matrix);
  }
  if (keepsShapes(matrix) && determinant > 0) {
    return describeRotationAndScaling(matrix, determinant);
  }
  if (keepsShapes(matrix)) {
    return describeReflection(matrix, determinant);
  }
  return describeShapeChange(matrix, determinant);
}

/**
 * Describes a matrix with determinant 0.
 */
function describeCollapse(matrix) {
  const zeroMatrix = { a: 0, b: 0, c: 0, d: 0 };
  const details = [
    "Every area becomes 0, so $\\det(A) = 0$.",
    "Different points land on the same spot, so $A^{-1}$ does not exist.",
  ];

  if (areMatricesClose(matrix, zeroMatrix)) {
    return { summary: "Space collapses onto the origin.", details: details };
  }

  // A projection is a matrix that gives the same result when used twice.
  const matrixUsedTwice = multiplyMatrices(matrix, matrix);
  if (areMatricesClose(matrixUsedTwice, matrix)) {
    details.push("Applying it a second time changes nothing, so $A^2 = A$.");
    return { summary: "Space is projected onto a line.", details: details };
  }

  return { summary: "Space collapses onto a line.", details: details };
}

/**
 * Describes a matrix that rotates, scales evenly, or does both.
 */
function describeRotationAndScaling(matrix, determinant) {
  const scale = calculateFirstColumnLength(matrix);
  const angle = calculateFirstColumnAngle(matrix);
  const scaleText = formatNumber(scale);
  const angleText = formatNumber(angle) + "°";
  const isScaled = !isClose(scale, 1);
  const isRotated = !isClose(angle, 0);

  if (!isScaled && !isRotated) {
    return {
      summary: "Nothing moves. This is the identity matrix.",
      details: [I_HAT + " stays at $(1, 0)$ and " + J_HAT + " stays at $(0, 1)$."],
    };
  }

  if (!isScaled) {
    const angleLatex = formatNumber(angle) + "^\\circ";
    return {
      summary: "Space rotates by " + angleText + " counterclockwise.",
      details: [
        I_HAT + " lands on $(\\cos " + angleLatex + ", \\sin " + angleLatex + ")$.",
        J_HAT + " lands on $(-\\sin " + angleLatex + ", \\cos " + angleLatex + ")$.",
        "Lengths, angles and areas stay the same, so $\\det(A) = 1$.",
      ],
    };
  }

  let summary = "Space scales by " + scaleText + " in every direction.";
  if (isRotated) {
    summary = "Space scales by " + scaleText + " and rotates by " + angleText + " counterclockwise.";
  }
  return {
    summary: summary,
    details: [
      "Shapes and angles stay the same. Only sizes change.",
      describeArea(determinant),
      describeOrientation(determinant),
    ],
  };
}

/**
 * Describes a matrix that reflects, with or without even scaling.
 */
function describeReflection(matrix, determinant) {
  const scale = calculateFirstColumnLength(matrix);

  // Reflecting i-hat across a line turns it by twice the angle of the line.
  const mirrorAngle = calculateFirstColumnAngle(matrix) / 2;

  let mirrorName = "the line at " + formatNumber(mirrorAngle) + "° from the x-axis";
  if (isClose(mirrorAngle, 0)) {
    mirrorName = "the x-axis";
  } else if (isClose(mirrorAngle, 90)) {
    mirrorName = "the y-axis";
  }

  let summary = "Space is reflected across " + mirrorName + ".";
  if (!isClose(scale, 1)) {
    summary = "Space is reflected across " + mirrorName + " and scaled by " + formatNumber(scale) + ".";
  }

  return {
    summary: summary,
    details: [describeArea(determinant), describeOrientation(determinant)],
  };
}

/**
 * Describes a matrix that turns squares into other shapes.
 */
function describeShapeChange(matrix, determinant) {
  const details = [describeArea(determinant), describeOrientation(determinant)];
  const hasOnesOnDiagonal = isClose(matrix.a, 1) && isClose(matrix.d, 1);
  const isDiagonal = isClose(matrix.b, 0) && isClose(matrix.c, 0);

  if (hasOnesOnDiagonal && isClose(matrix.c, 0)) {
    details.unshift(I_HAT + " stays in place while " + J_HAT + " leans sideways.");
    return { summary: "Space slants sideways. This is a shear.", details: details };
  }

  if (hasOnesOnDiagonal && isClose(matrix.b, 0)) {
    details.unshift(J_HAT + " stays in place while " + I_HAT + " leans up or down.");
    return { summary: "Space slants up or down. This is a shear.", details: details };
  }

  if (isDiagonal) {
    const summary =
      "Space scales by " + formatNumber(matrix.a) + " along x and by " + formatNumber(matrix.d) + " along y.";
    return { summary: summary, details: details };
  }

  if (determinant < 0) {
    return { summary: "Space changes shape and is flipped over.", details: details };
  }
  return { summary: "Space changes shape without being flipped over.", details: details };
}
