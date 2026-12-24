// The Inspector tab: presets, rotation, explanation and the live cards.

import { isInTrack } from "./course-track.js";
import { updateDeterminantFormula } from "./determinant-formula.js";
import { calculateEigen } from "./eigen.js";
import { describeMatrix } from "./explanation.js";
import {
  areFractionsChosen,
  createEqualityLatex,
  createMatrixLatex,
  createNumberLatex,
  formatNumber,
  isShownExactly,
  setFractionsShown,
  showSentences,
} from "./math-text.js";
import { calculateDeterminant, isClose, keepsShapes, transformPoint } from "./matrix.js";
import { playMatrix } from "./playback.js";
import { PRESET_BANK, PRESETS } from "./presets.js";
import { requestRender } from "./render-loop.js";
import { resetTestVector, showFullMatrix, showOnlyLayers, state } from "./state.js";
import {
  calculateRank,
  calculateReducedForm,
  findColumnSpaceDirection,
  findNullSpaceDirection,
} from "./subspaces.js";

const rotationSlider = document.getElementById("rotation-slider");
const rotationValue = document.getElementById("rotation-value");
const explanationSummary = document.getElementById("explanation-summary");
const explanationDetails = document.getElementById("explanation-details");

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
 * Describes Ax as a combination of the columns.
 */
function describeTestVector(matrix) {
  const x = state.testVector;
  const image = transformPoint(matrix, x);
  const firstColumn = "\\begin{bmatrix} " + createNumberLatex(matrix.a) + " \\\\ " + createNumberLatex(matrix.c) + " \\end{bmatrix}";
  const secondColumn = "\\begin{bmatrix} " + createNumberLatex(matrix.b) + " \\\\ " + createNumberLatex(matrix.d) + " \\end{bmatrix}";

  // Put a negative second factor in brackets, as in 2u + (-3)v.
  let secondFactor = createNumberLatex(x.y);
  if (x.y < 0) {
    secondFactor = "(" + secondFactor + ")";
  }

  return [
    "$\\mathbf{x} = (" + createNumberLatex(x.x) + ", " + createNumberLatex(x.y) + ")$",
    "$A\\mathbf{x} = " + createNumberLatex(x.x) + "\\,\\htmlClass{i-hat-value}{" + firstColumn + "} + " +
      secondFactor + "\\,\\htmlClass{j-hat-value}{" + secondColumn + "}$",
    "$A\\mathbf{x}$ lands on $(" + createNumberLatex(image.x) + ", " + createNumberLatex(image.y) + ")$.",
  ];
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
 * Returns a sentence such as "Symmetric: yes".
 */
function createPropertySentence(name, isTrue) {
  if (isTrue) {
    return name + ": yes";
  }
  return name + ": no";
}

/**
 * Lists the properties that students are most often asked to check.
 */
function describeProperties(matrix) {
  const determinant = calculateDeterminant(matrix);
  const eigenType = calculateEigen(matrix).type;
  const isOrthogonal = keepsShapes(matrix) && isClose(Math.abs(determinant), 1);

  return [
    createPropertySentence("Invertible, $\\det(A) \\neq 0$", !isClose(determinant, 0)),
    createPropertySentence("Symmetric, $A = A^T$", isClose(matrix.b, matrix.c)),
    createPropertySentence("Orthogonal, $A^T A = I$", isOrthogonal),
    createPropertySentence("Diagonalizable over $\\mathbb{R}$", eigenType === "distinct" || eigenType === "scalar"),
  ];
}

// Each card has a <details> element and a function that writes its sentences.
const CARDS = [
  { id: "test-vector-card", describe: describeTestVector },
  { id: "subspaces-card", describe: describeSubspaces },
  { id: "eigen-card", describe: describeEigen },
  { id: "properties-card", describe: describeProperties },
];

/**
 * Updates everything in the Inspector tab for the current matrix.
 */
export function updateInspector(matrix) {
  rotationSlider.value = state.rotationAngle;
  rotationValue.textContent = state.rotationAngle + "°";

  const explanation = describeMatrix(matrix);
  explanationSummary.textContent = explanation.summary;
  showSentences(explanationDetails, explanation.details);

  updateDeterminantFormula(matrix);

  for (const card of CARDS) {
    // Skip closed cards, because rendering their formulas would be wasted.
    const element = document.getElementById(card.id);
    if (element.open) {
      showSentences(element.querySelector("ul"), card.describe(matrix));
    }
  }
}

function handleRotationInput() {
  state.rotationAngle = Number(rotationSlider.value);
  showFullMatrix();
  requestRender();
}

/**
 * Adds one button to the panel for every preset matrix.
 */
function createPresetButtons() {
  const container = document.getElementById("preset-buttons");
  for (const preset of PRESETS) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = preset.name;
    button.addEventListener("click", () => playMatrix(preset.matrix));
    container.appendChild(button);
  }
}

/**
 * Fills the preset bank with the presets of the chosen course.
 */
export function updatePresetBank() {
  const select = document.getElementById("preset-bank");
  select.replaceChildren(new Option("Choose a matrix…", ""));

  for (const group of PRESET_BANK) {
    const presets = group.presets.filter((preset) => isInTrack(preset.courses));
    if (presets.length > 0) {
      const groupElement = document.createElement("optgroup");
      groupElement.label = group.topic;
      for (const preset of presets) {
        const option = new Option(preset.name + " (" + preset.courses.join(", ") + ")", preset.name);
        groupElement.append(option);
      }
      select.append(groupElement);
    }
  }
}

function handlePresetBankChange(event) {
  for (const group of PRESET_BANK) {
    for (const preset of group.presets) {
      if (preset.name === event.target.value) {
        showOnlyLayers(preset.layers);
        resetTestVector();
        playMatrix(preset.matrix);
      }
    }
  }
}

function handleFractionsChange(event) {
  setFractionsShown(event.target.checked);
  requestRender();
}

export function connectInspector() {
  createPresetButtons();
  updatePresetBank();
  document.getElementById("preset-bank").addEventListener("change", handlePresetBankChange);
  document.getElementById("fractions-checkbox").addEventListener("change", handleFractionsChange);
  rotationSlider.addEventListener("input", handleRotationInput);

  for (const card of CARDS) {
    // A card is empty until it is opened, so draw again when that happens.
    document.getElementById(card.id).addEventListener("toggle", requestRender);
  }
}
