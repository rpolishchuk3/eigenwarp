// Puts the KaTeX labels next to the arrows and lines on the graph.

import { calculateEigen } from "../math/eigen.js";
import { renderTextWithMath } from "../math-text.js";
import { multiplyMatrices } from "../math/matrix.js";
import { calculateLabelPosition } from "../shapes.js";
import { calculateRank, findColumnSpaceDirection, findNullSpaceDirection } from "../math/subspaces.js";
import { mathToScreen } from "../view.js";
import { describeLimits } from "./handles.js";
import { listTipLabels } from "./scene.js";
import { getCurrentMatrix, getStages, state } from "./state.js";

// How far along a line its label sits, as a fraction of the smaller graph side.
const EIGENVECTOR_LABEL_REACH = 0.36;
const SUBSPACE_LABEL_REACH = 0.45;

// How far beside a line its label sits, in pixels.
const LINE_LABEL_OFFSET = 22;

const canvasArea = document.getElementById("canvas-area");
const statusPill = document.getElementById("canvas-status");

// The label elements on the graph. They are used again for every frame.
const labelElements = [];

/**
 * Returns a pixel position beside a line through the origin.
 */
function calculateLineLabelPosition(view, direction, reach) {
  const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
  let unitX = direction.x / length;
  let unitY = direction.y / length;

  // Both ends of the line are the same line, so always use the upper end.
  if (unitY < 0) {
    unitX = -unitX;
    unitY = -unitY;
  }

  const origin = mathToScreen(view, { x: 0, y: 0 });
  const distance = Math.min(view.width, view.height) * reach;
  return {
    x: origin.x + unitX * distance + unitY * LINE_LABEL_OFFSET,
    y: origin.y - unitY * distance + unitX * LINE_LABEL_OFFSET,
  };
}

/**
 * Returns the labels of the lines that belong to a matrix.
 */
function listLineLabels(view) {
  const labels = [];
  let matrix = getCurrentMatrix();
  let name = "A";
  if (state.mode === "compose") {
    const [first, second] = getStages();
    matrix = multiplyMatrices(second, first);
    name = state.order;
  }

  if (state.layers.eigenvectors && state.mode !== "system") {
    calculateEigen(matrix).vectors.forEach((vector, index) => {
      const pixel = calculateLineLabelPosition(view, vector, EIGENVECTOR_LABEL_REACH);
      labels.push({ latex: "\\lambda_" + (index + 1), className: "eigenvector-value", pixel: pixel });
    });
  }

  const isLine = calculateRank(matrix) === 1;
  const showsColumnPicture = state.mode === "system" && state.systemView === "column";
  const showsLayer = state.layers.subspaces && (state.mode === "map" || state.mode === "compose");
  if (isLine && (showsColumnPicture || showsLayer)) {
    const pixel = calculateLineLabelPosition(view, findColumnSpaceDirection(matrix), SUBSPACE_LABEL_REACH);
    labels.push({ latex: "\\mathrm{Col}(" + name + ")", className: "column-space-value", pixel: pixel });
  }
  if (isLine && showsLayer) {
    const pixel = calculateLineLabelPosition(view, findNullSpaceDirection(matrix), SUBSPACE_LABEL_REACH);
    labels.push({ latex: "\\mathrm{Null}(" + name + ")", className: "null-space-value", pixel: pixel });
  }
  return labels;
}

/**
 * Places every label for the current state and hides the ones off screen.
 */
export function updateLabels(view) {
  const labels = listLineLabels(view);
  for (const label of listTipLabels()) {
    labels.push({ latex: label.latex, className: label.className, pixel: calculateLabelPosition(view, label.tip) });
  }

  while (labelElements.length < labels.length) {
    const element = document.createElement("span");
    canvasArea.append(element);
    labelElements.push(element);
  }
  labelElements.forEach((element, index) => {
    element.hidden = true;
    if (index < labels.length) {
      const { latex, className, pixel } = labels[index];
      const isVisible = pixel.x > 0 && pixel.x < view.width && pixel.y > 0 && pixel.y < view.height;
      element.hidden = !isVisible;
      element.className = "graph-label " + className;
      renderTextWithMath(element, "$" + latex + "$");
      element.style.transform = "translate(" + pixel.x + "px, " + pixel.y + "px) translate(-50%, -50%)";
    }
  });

  const status = describeLimits();
  statusPill.hidden = status === "";
  renderTextWithMath(statusPill, status);
}
