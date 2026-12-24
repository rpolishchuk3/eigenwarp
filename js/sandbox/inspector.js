// The live inspector: what A does, its properties, and the calculations.

import { calculateEigen } from "../math/eigen.js";
import {
  areFractionsChosen,
  createEqualityLatex,
  createMatrixLatex,
  createNumberLatex,
  formatNumber,
  isShownExactly,
  renderTextWithMath,
  showSentences,
} from "../math-text.js";
import { calculateDeterminant, isClose, keepsShapes } from "../math/matrix.js";
import { requestRender } from "../render-loop.js";
import {
  calculateRank,
  calculateReducedForm,
  findColumnSpaceDirection,
  findNullSpaceDirection,
} from "../math/subspaces.js";
import { calculateSvd } from "../math/svd.js";
import { updateDeterminantFormula } from "./determinant-formula.js";
import { describeMatrix } from "./explanation.js";
import { showFullMatrix, state } from "./state.js";

const rotationSection = document.getElementById("rotation-section");
const rotationSlider = document.getElementById("rotation-slider");
const rotationValue = document.getElementById("rotation-value");
const explanationSummary = document.getElementById("explanation-summary");
const explanationDetails = document.getElementById("explanation-details");
const badgeList = document.getElementById("badges");

/**
 * Returns a direction as LaTeX, scaled so that its longer side is 1.
 */
function createDirectionLatex(direction) {
  let longerSide = direction.x;
  if (Math.abs(direction.y) > Math.abs(direction.x)) {
    longerSide = direction.y;
  }
  return "(" + formatNumber(direction.x / longerSide) + ", " + formatNumber(direction.y / longerSide) + ")";
}

/**
 * Describes the rank, the row reduction, the column space and the null space.
 */
function describeSubspaces(matrix) {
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
    "$\\mathrm{rank}(A) + \\mathrm{nullity}(A) = " + rank + " + " + nullity + " = 2$",
    "$\\mathrm{RREF}(A) = " + createMatrixLatex(calculateReducedForm(matrix)) + "$",
    "$\\mathrm{Col}(A)$ is " + columnSpace + ".",
    "$\\mathrm{Null}(A)$ is " + nullSpace + ".",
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
 * Describes the eigenvalues and what they mean for the eigenvector lines.
 */
function describeEigen(matrix) {
  const eigen = calculateEigen(matrix);
  const polynomial =
    "\\lambda^2" + createPolynomialTerm(-eigen.trace, "\\lambda") + createPolynomialTerm(eigen.determinant, "");
  const sentences = ["$" + polynomial + " = 0$"];

  // The quadratic formula is exact even when the eigenvalues are irrational.
  const discriminant = eigen.trace * eigen.trace - 4 * eigen.determinant;
  if (areFractionsChosen() && isShownExactly(eigen.trace) && isShownExactly(discriminant)) {
    sentences.push(
      "$\\lambda = \\dfrac{" + createNumberLatex(eigen.trace) + " \\pm \\sqrt{" + createNumberLatex(discriminant) + "}}{2}$"
    );
  }

  if (eigen.type === "distinct") {
    const firstValue = createEqualityLatex(eigen.values[0]);
    const secondValue = createEqualityLatex(eigen.values[1]);
    sentences.push("$\\lambda_1 " + firstValue + "$ and $\\lambda_2 " + secondValue + "$");
    sentences.push("There are two eigenvector lines, so $A$ is diagonalizable.");
  } else if (eigen.type === "scalar") {
    sentences.push("$\\lambda " + createEqualityLatex(eigen.values[0]) + "$, twice");
    sentences.push("Every direction is an eigenvector, so $A$ is diagonalizable.");
  } else if (eigen.type === "defective") {
    sentences.push("$\\lambda " + createEqualityLatex(eigen.values[0]) + "$, twice");
    sentences.push("There is only one eigenvector line, so $A$ is not diagonalizable.");
  } else {
    sentences.push("$\\lambda " + createComplexPairLatex(eigen.realPart, eigen.imaginaryPart) + "$");
    sentences.push(
      "No real line stays in place, so $A$ is diagonalizable over $\\mathbb{C}$ but not over $\\mathbb{R}$."
    );
  }

  const hasZeroEigenvalue = eigen.values.some((value) => isClose(value, 0));
  if (hasZeroEigenvalue) {
    sentences.push(
      "The eigenvectors for $\\lambda = 0$ are the nonzero vectors in $\\mathrm{Null}(A)$, because $A\\mathbf{v} = 0\\mathbf{v} = \\mathbf{0}$."
    );
  }
  return sentences;
}

/**
 * Describes the singular values and what they mean for the unit circle.
 */
function describeSingularValues(matrix) {
  const [largest, smallest] = calculateSvd(matrix).singularValues;
  const sentences = [
    "$\\sigma_1 " + createEqualityLatex(largest) + "$ and $\\sigma_2 " + createEqualityLatex(smallest) + "$",
    "The unit circle becomes an ellipse. These are half the lengths of its axes.",
    "$\\sigma_1\\sigma_2 = |\\det(A)|$",
  ];
  if (!isClose(smallest, 0)) {
    sentences.push("Condition number: $\\sigma_1 / \\sigma_2 " + createEqualityLatex(largest / smallest) + "$");
  }
  return sentences;
}

/**
 * Lists the properties that students are most often asked to check.
 */
function listProperties(matrix) {
  const determinant = calculateDeterminant(matrix);
  const eigenType = calculateEigen(matrix).type;
  return [
    { name: "Invertible", isTrue: !isClose(determinant, 0) },
    { name: "Symmetric", isTrue: isClose(matrix.b, matrix.c) },
    { name: "Orthogonal", isTrue: keepsShapes(matrix) && isClose(Math.abs(determinant), 1) },
    { name: "Diagonalizable over $\\mathbb{R}$", isTrue: eigenType === "distinct" || eigenType === "scalar" },
  ];
}

/**
 * Shows each property with a check mark or a cross, and then rank and nullity.
 */
function updateBadges(matrix) {
  const rank = calculateRank(matrix);
  const badges = [];
  for (const property of listProperties(matrix)) {
    let mark = "✕ Not ";
    let name = property.name.charAt(0).toLowerCase() + property.name.slice(1);
    if (property.isTrue) {
      mark = "✓ ";
      name = property.name;
    }
    badges.push({ text: mark + name, isTrue: property.isTrue });
  }
  badges.push({ text: "Rank " + rank, isTrue: false }, { text: "Nullity " + (2 - rank), isTrue: false });

  while (badgeList.children.length < badges.length) {
    badgeList.append(document.createElement("li"));
  }
  badges.forEach((badge, index) => {
    renderTextWithMath(badgeList.children[index], badge.text);
    badgeList.children[index].classList.toggle("is-true", badge.isTrue);
  });
}

// Each card has a <details> element and a function that writes its sentences.
const CARDS = [
  { id: "subspaces-card", describe: describeSubspaces },
  { id: "eigen-card", describe: describeEigen },
  { id: "svd-card", describe: describeSingularValues },
];

/**
 * Updates the whole inspector for the current matrix A.
 */
export function updateInspector(matrix) {
  rotationSection.hidden = state.mode !== "map";
  rotationSlider.value = state.rotationAngle;
  rotationValue.textContent = state.rotationAngle + "°";

  const explanation = describeMatrix(matrix);
  explanationSummary.textContent = explanation.summary;
  showSentences(explanationDetails, explanation.details);
  updateBadges(matrix);
  updateDeterminantFormula(matrix);

  for (const card of CARDS) {
    // Skip closed cards, because rendering their formulas would be wasted.
    const element = document.getElementById(card.id);
    if (element.open) {
      showSentences(element.querySelector("ul"), card.describe(matrix));
    }
  }
}

export function connectInspector() {
  rotationSlider.addEventListener("input", () => {
    state.rotationAngle = Number(rotationSlider.value);
    showFullMatrix();
    requestRender();
  });

  for (const card of CARDS) {
    // A card is empty until it is opened, so draw again when that happens.
    document.getElementById(card.id).addEventListener("toggle", requestRender);
  }
}
