// The live inspector: what the matrix does, its properties, and the cards with
// calculations. In Compose mode it describes the product and not A alone.

import { calculateEigen } from "../math/eigen.js";
import { renderFormula, renderTextWithMath, showSentences } from "../math-text.js";
import { areMatricesClose, calculateDeterminant, isSingular, keepsShapes, transposeMatrix } from "../math/matrix.js";
import { isClose } from "../math/precision.js";
import { calculateRank } from "../math/subspaces.js";
import { calculateSvd } from "../math/svd.js";
import { createEqualityLatex, formatNumber } from "../number-format.js";
import { requestRender } from "../render-loop.js";
import { describeEigen, describeSingularValues, describeSubspaces } from "./cards.js";
import { updateDeterminantFormula } from "./determinant-formula.js";
import { describeMatrix } from "./explanation.js";
import { getSubject, showFullMatrix, state } from "./state.js";

const rotationCard = document.getElementById("rotation-card");
const rotationSlider = document.getElementById("rotation-slider");
const rotationValue = document.getElementById("rotation-value");
const subjectName = document.getElementById("subject-name");
const explanation = document.getElementById("explanation");
const explanationSummary = document.getElementById("explanation-summary");
const explanationDetails = document.getElementById("explanation-details");
const mainBadges = document.getElementById("main-badges");
const moreBadges = document.getElementById("more-badges");
const conditionNote = document.getElementById("condition-note");

// From this condition number on, the panel warns that the matrix is almost
// singular. The warning never changes the rank or any other property.
const LARGE_CONDITION_NUMBER = 1000;

// The cards that write their own sentences.
const CARDS = [
  { id: "subspaces-card", describe: describeSubspaces },
  { id: "eigen-card", describe: describeEigen },
  { id: "svd-card", describe: describeSingularValues },
];

// The cards that are open when a mode is shown for the first time.
const OPEN_CARDS = {
  map: ["determinant-card"],
  system: [],
  compose: [],
  basis: [],
};

// The mode that the cards belong to now, and the open cards of each mode.
let shownMode = null;
const openCards = structuredClone(OPEN_CARDS);

/**
 * Shows a list of short facts. isTrue is true, false, or null for a fact that
 * is not a yes or no question.
 */
function showBadges(list, badges) {
  while (list.children.length < badges.length) {
    list.append(document.createElement("li"));
  }
  badges.forEach((badge, index) => {
    let text = badge.name;
    if (badge.isTrue === true) {
      text = "✓ " + badge.name;
    } else if (badge.isTrue === false) {
      text = "✕ Not " + badge.name.charAt(0).toLowerCase() + badge.name.slice(1);
    }
    renderTextWithMath(list.children[index], text);
    list.children[index].classList.toggle("is-true", badge.isTrue === true);
  });
}

function updateBadges(matrix, name) {
  const determinant = calculateDeterminant(matrix);
  const rank = calculateRank(matrix);
  const eigenType = calculateEigen(matrix).type;
  showBadges(mainBadges, [
    { name: "Invertible", isTrue: !isSingular(matrix) },
    { name: "Rank " + rank, isTrue: null },
    { name: "$\\det(" + name + ") " + createEqualityLatex(determinant) + "$", isTrue: null },
  ]);
  showBadges(moreBadges, [
    { name: "Symmetric", isTrue: areMatricesClose(matrix, transposeMatrix(matrix)) },
    { name: "Orthogonal", isTrue: keepsShapes(matrix) && isClose(Math.abs(determinant), 1) },
    { name: "Diagonalizable over $\\mathbb{R}$", isTrue: eigenType === "distinct" || eigenType === "scalar" },
    { name: "Nullity " + (2 - rank), isTrue: null },
  ]);
}

/**
 * Warns when the matrix is invertible, but almost singular.
 */
function updateConditionNote(matrix, name) {
  const [largest, smallest] = calculateSvd(matrix).singularValues;
  const isNearlySingular = smallest > 0 && largest / smallest >= LARGE_CONDITION_NUMBER;
  conditionNote.hidden = !isNearlySingular;
  if (isNearlySingular) {
    renderTextWithMath(
      conditionNote,
      "$" + name + "$ is invertible, but almost singular. Its condition number is about " +
        formatNumber(Number((largest / smallest).toPrecision(3))) + ", so tiny changes in the numbers can change a solution a lot."
    );
  }
}

/**
 * Opens the cards of a mode the way they were left. Every mode starts with
 * few open cards, so that its main result is easy to find.
 */
function updateOpenCards() {
  if (shownMode === state.mode) {
    return;
  }
  shownMode = state.mode;
  for (const card of document.querySelectorAll(".inspector details")) {
    card.open = openCards[state.mode].includes(card.id);
  }
}

/**
 * Updates the whole inspector to match the state.
 */
export function updateInspector() {
  const { name, matrix } = getSubject();
  updateOpenCards();

  if (subjectName.dataset.name !== name) {
    subjectName.dataset.name = name;
    renderFormula(subjectName, name);
  }
  rotationCard.hidden = state.mode !== "map";
  rotationSlider.value = state.rotationAngle;
  rotationValue.textContent = state.rotationAngle + "°";

  // In the other modes the sentences above already tell the story.
  explanation.hidden = state.mode !== "map" && state.mode !== "compose";
  if (!explanation.hidden) {
    const { summary, details } = describeMatrix(matrix, name);
    explanationSummary.textContent = summary;
    showSentences(explanationDetails, details);
  }
  updateBadges(matrix, name);
  updateConditionNote(matrix, name);
  updateDeterminantFormula(matrix, name);

  for (const card of CARDS) {
    // Skip closed cards, because rendering their formulas would be wasted.
    const element = document.getElementById(card.id);
    if (element.open) {
      showSentences(element.querySelector("ul"), card.describe(matrix, name));
    }
  }
}

export function connectInspector() {
  rotationSlider.addEventListener("input", () => {
    state.rotationAngle = Number(rotationSlider.value);
    showFullMatrix();
    requestRender();
  });
  for (const card of document.querySelectorAll(".inspector details")) {
    card.addEventListener("toggle", () => {
      openCards[shownMode] = [...document.querySelectorAll(".inspector details[open]")].map((element) => element.id);

      // A card is empty until it is opened, so draw again when that happens.
      requestRender();
    });
  }
}
