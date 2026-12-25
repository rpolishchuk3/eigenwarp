// Describes in plain words what a matrix does to space.
// Formulas inside the sentences are LaTeX between $ signs.

import {
  areMatricesClose,
  calculateDeterminant,
  calculateFirstColumnAngle,
  calculateFirstColumnLength,
  isDiagonalMatrix,
  keepsShapes,
  multiplyMatrices,
} from "../math/matrix.js";
import { isClose } from "../math/precision.js";
import { calculateRank } from "../math/subspaces.js";
import { formatNumber, isShownExactly } from "../number-format.js";

const I_HAT = "$\\hat{\\imath}$";
const J_HAT = "$\\hat{\\jmath}$";

/**
 * Returns a number for a sentence, with "about" in front when it is rounded.
 */
function createRoundedText(value) {
  if (isShownExactly(value)) {
    return formatNumber(value);
  }
  return "about " + formatNumber(value);
}

/**
 * Returns the sentence that explains the determinant as a change in area.
 */
function describeArea(determinant) {
  const area = Math.abs(determinant);

  if (isClose(area, 1)) {
    return "Areas stay the same size.";
  }
  return "Every area is multiplied by " + createRoundedText(area) + ".";
}

/**
 * Returns the sentence that explains the sign of the determinant.
 */
function describeOrientation(determinant, name) {
  if (determinant < 0) {
    return "Space is flipped over, so $\\det(" + name + ") < 0$.";
  }
  return "Space is not flipped over, so $\\det(" + name + ") > 0$.";
}

/**
 * Returns a one sentence summary and a list of details about the matrix.
 */
export function describeMatrix(matrix, name) {
  const determinant = calculateDeterminant(matrix);

  if (isClose(determinant, 0)) {
    return describeCollapse(matrix, name);
  }
  if (keepsShapes(matrix) && determinant > 0) {
    return describeRotationAndScaling(matrix, determinant, name);
  }
  if (keepsShapes(matrix)) {
    return describeReflection(matrix, determinant, name);
  }
  return describeShapeChange(matrix, determinant, name);
}

/**
 * Describes a matrix with determinant 0.
 */
function describeCollapse(matrix, name) {
  const details = [
    "Every area becomes 0, so $\\det(" + name + ") = 0$.",
    "Different points land on the same spot, so $" + name + "$ has no inverse.",
  ];

  if (calculateRank(matrix) === 0) {
    return { summary: "Space collapses onto the origin.", details: details };
  }

  // A projection is a matrix that gives the same result when used twice.
  const matrixUsedTwice = multiplyMatrices(matrix, matrix);
  if (areMatricesClose(matrixUsedTwice, matrix)) {
    details.push("Applying it a second time changes nothing. Such a matrix is called a projection.");
    return { summary: "Space is projected onto a line.", details: details };
  }

  return { summary: "Space collapses onto a line.", details: details };
}

/**
 * Describes a matrix that rotates, scales evenly, or does both.
 */
function describeRotationAndScaling(matrix, determinant, name) {
  const scale = calculateFirstColumnLength(matrix);
  const angle = calculateFirstColumnAngle(matrix);
  const scaleText = createRoundedText(scale);
  const angleText = createRoundedText(angle) + "°";
  const isScaled = !isClose(scale, 1);
  const isRotated = !isClose(angle, 0, 360);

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
        "Lengths, angles and areas stay the same, so $\\det(" + name + ") = 1$.",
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
      describeOrientation(determinant, name),
    ],
  };
}

/**
 * Describes a matrix that reflects, with or without even scaling.
 */
function describeReflection(matrix, determinant, name) {
  const scale = calculateFirstColumnLength(matrix);

  // Reflecting i-hat across a line turns it by twice the angle of the line.
  const mirrorAngle = calculateFirstColumnAngle(matrix) / 2;

  let mirrorName = "the line at " + createRoundedText(mirrorAngle) + "° from the x-axis";
  if (isClose(mirrorAngle, 0, 180)) {
    mirrorName = "the x-axis";
  } else if (isClose(mirrorAngle, 90)) {
    mirrorName = "the y-axis";
  }

  let summary = "Space is reflected across " + mirrorName + ".";
  if (!isClose(scale, 1)) {
    summary = "Space is reflected across " + mirrorName + " and scaled by " + createRoundedText(scale) + ".";
  }

  return {
    summary: summary,
    details: [describeArea(determinant), describeOrientation(determinant, name)],
  };
}

/**
 * Describes a matrix that turns squares into other shapes.
 */
function describeShapeChange(matrix, determinant, name) {
  const details = [describeArea(determinant), describeOrientation(determinant, name)];
  const hasOnesOnDiagonal = isClose(matrix.a, 1) && isClose(matrix.d, 1);

  if (hasOnesOnDiagonal && matrix.c === 0) {
    details.unshift(I_HAT + " stays in place while " + J_HAT + " leans sideways.");
    return { summary: "Space slants sideways. This is a shear.", details: details };
  }

  if (hasOnesOnDiagonal && matrix.b === 0) {
    details.unshift(J_HAT + " stays in place while " + I_HAT + " leans up or down.");
    return { summary: "Space slants up or down. This is a shear.", details: details };
  }

  if (isDiagonalMatrix(matrix)) {
    const summary =
      "Space scales by " + formatNumber(matrix.a) + " along x and by " + formatNumber(matrix.d) + " along y.";
    return { summary: summary, details: details };
  }

  if (determinant < 0) {
    return { summary: "Space changes shape and is flipped over.", details: details };
  }
  return { summary: "Space changes shape without being flipped over.", details: details };
}
