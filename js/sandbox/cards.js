// The texts in the cards of the panel: subspaces, eigenvalues and singular
// values. name is what the matrix is called, such as "A" or "BA".

import { calculateEigen } from "../math/eigen.js";
import {
  calculateRank,
  calculateReducedForm,
  findColumnSpaceDirection,
  findNullSpaceDirection,
} from "../math/subspaces.js";
import { calculateSvd } from "../math/svd.js";
import {
  areFractionsChosen,
  createEqualityLatex,
  createMatrixEqualityLatex,
  createNumberLatex,
  createPointLatex,
  isShownExactly,
} from "../number-format.js";

/**
 * Returns a direction as LaTeX, scaled so that its longer side is 1.
 */
function createDirectionLatex(direction) {
  let longerSide = direction.x;
  if (Math.abs(direction.y) > Math.abs(direction.x)) {
    longerSide = direction.y;
  }
  return createPointLatex({ x: direction.x / longerSide, y: direction.y / longerSide });
}

/**
 * Describes the rank, the row reduction, the column space and the null space.
 */
export function describeSubspaces(matrix, name) {
  const rank = calculateRank(matrix);
  const nullity = 2 - rank;

  let columnSpace = "the whole plane";
  let nullSpace = "only $\\mathbf{0}$";
  if (rank === 1) {
    columnSpace = "the line through $" + createDirectionLatex(findColumnSpaceDirection(matrix)) + "$";
    nullSpace = "the line through $" + createDirectionLatex(findNullSpaceDirection(matrix)) + "$";
  } else if (rank === 0) {
    columnSpace = "only $\\mathbf{0}$";
    nullSpace = "the whole plane";
  }

  return [
    "$\\mathrm{rank}(" + name + ") + \\mathrm{nullity}(" + name + ") = " + rank + " + " + nullity + " = 2$",
    "$\\mathrm{RREF}(" + name + ") " + createMatrixEqualityLatex(calculateReducedForm(matrix)) + "$",
    "$\\mathrm{Col}(" + name + ")$ is " + columnSpace + ".",
    "$\\mathrm{Null}(" + name + ")$ is " + nullSpace + ".",
  ];
}

/**
 * Returns one term of a polynomial with its sign, such as "- 3\\lambda".
 * A term with factor 0 is left out, and a factor of 1 is not written.
 */
function createPolynomialTerm(factor, symbol) {
  const size = createNumberLatex(Math.abs(factor));
  if (size === "0") {
    return "";
  }

  let sign = " + ";
  if (factor < 0) {
    sign = " - ";
  }
  if (size === "1" && symbol !== "") {
    return sign + symbol;
  }
  return sign + size + symbol;
}

/**
 * Returns a complex conjugate pair as LaTeX, such as "= 1 \\pm 2i".
 */
function createComplexPairLatex(realPart, imaginaryPart) {
  let relation = "\\approx ";
  if (isShownExactly(realPart) && isShownExactly(imaginaryPart)) {
    relation = "= ";
  }

  let realText = createNumberLatex(realPart) + " ";
  if (realText === "0 ") {
    realText = "";
  }
  let imaginaryText = createNumberLatex(imaginaryPart);
  if (imaginaryText === "1") {
    imaginaryText = "";
  }
  return relation + realText + "\\pm " + imaginaryText + "i";
}

/**
 * Returns the characteristic equation. The sign is ≈ when a factor is rounded.
 */
function describePolynomial(eigen, polynomial) {
  if (isShownExactly(eigen.trace) && isShownExactly(eigen.determinant)) {
    return "Characteristic equation: $" + polynomial + " = 0$";
  }
  return "Characteristic equation, with rounded factors: $" + polynomial + " \\approx 0$";
}

/**
 * Describes the eigenvalues and what they mean for the eigenvector lines.
 */
export function describeEigen(matrix, name) {
  const eigen = calculateEigen(matrix);
  const polynomial =
    "\\lambda^2" + createPolynomialTerm(-eigen.trace, "\\lambda") + createPolynomialTerm(eigen.determinant, "");
  const sentences = [describePolynomial(eigen, polynomial)];

  // The quadratic formula is exact even when the eigenvalues are irrational.
  const discriminant = eigen.discriminant;
  if (areFractionsChosen() && isShownExactly(eigen.trace) && isShownExactly(discriminant)) {
    sentences.push(
      "$\\lambda = \\dfrac{" + createNumberLatex(eigen.trace) + " \\pm \\sqrt{" + createNumberLatex(discriminant) + "}}{2}$"
    );
  }

  if (eigen.type === "distinct") {
    const firstValue = createEqualityLatex(eigen.values[0]);
    const secondValue = createEqualityLatex(eigen.values[1]);
    sentences.push("$\\lambda_1 " + firstValue + "$ and $\\lambda_2 " + secondValue + "$");
    sentences.push("There are two eigenvector lines, so $" + name + "$ is diagonalizable.");
  } else if (eigen.type === "scalar") {
    sentences.push("$\\lambda " + createEqualityLatex(eigen.values[0]) + "$, twice");
    sentences.push("Every direction is an eigenvector, so $" + name + "$ is diagonalizable.");
  } else if (eigen.type === "defective") {
    sentences.push("$\\lambda " + createEqualityLatex(eigen.values[0]) + "$, twice");
    sentences.push("There is only one eigenvector line, so $" + name + "$ is not diagonalizable.");
  } else {
    sentences.push("$\\lambda " + createComplexPairLatex(eigen.realPart, eigen.imaginaryPart) + "$");
    sentences.push(
      "No real line stays in place, so $" + name + "$ is diagonalizable over $\\mathbb{C}$ but not over $\\mathbb{R}$."
    );
  }

  const hasZeroEigenvalue = eigen.values.some((value) => value === 0);
  if (hasZeroEigenvalue) {
    sentences.push(
      "The eigenvectors for $\\lambda = 0$ are the nonzero vectors in $\\mathrm{Null}(" + name + ")$."
    );
  }
  return sentences;
}

/**
 * Describes the singular values and what they mean for the unit circle.
 */
export function describeSingularValues(matrix, name) {
  const [largest, smallest] = calculateSvd(matrix).singularValues;
  const sentences = [
    "$\\sigma_1 " + createEqualityLatex(largest) + "$ and $\\sigma_2 " + createEqualityLatex(smallest) + "$",
    "The unit circle becomes an ellipse. These are half the lengths of its axes.",
    "$\\sigma_1\\sigma_2 = |\\det(" + name + ")|$",
  ];
  if (smallest !== 0) {
    sentences.push("Condition number: $\\sigma_1 / \\sigma_2 " + createEqualityLatex(largest / smallest) + "$");
  }
  return sentences;
}
