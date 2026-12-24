// Moves the KaTeX labels on top of the graph to the right places.

import { calculateEigen } from "./eigen.js";
import { transformPoint } from "./matrix.js";
import { calculateLabelPosition } from "./shapes.js";
import { getCurrentMatrix, getDrawnMatrix, state } from "./state.js";
import { calculateRank, findColumnSpaceDirection, findNullSpaceDirection } from "./subspaces.js";
import { mathToScreen } from "./view.js";

// How far along a line its label sits, as a fraction of the smaller graph side.
const EIGENVECTOR_LABEL_REACH = 0.36;
const SUBSPACE_LABEL_REACH = 0.45;

// How far beside a line its label sits, in pixels.
const LINE_LABEL_OFFSET = 22;

/**
 * Shows a label with its centre at the given pixel, or hides it when that
 * pixel is off screen.
 */
function showLabel(view, id, pixel) {
  const label = document.getElementById(id);
  if (pixel.x < 0 || pixel.x > view.width || pixel.y < 0 || pixel.y > view.height) {
    label.hidden = true;
    return;
  }

  const moveToPixel = "translate(" + pixel.x + "px, " + pixel.y + "px)";
  label.style.transform = moveToPixel + " translate(-50%, -50%)";
  label.hidden = false;
}

function hideLabel(id) {
  document.getElementById(id).hidden = true;
}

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
 * Places the labels of the eigenvector lines.
 */
function updateEigenvectorLabels(view, matrix) {
  const ids = ["eigenvector-label-1", "eigenvector-label-2"];
  const vectors = calculateEigen(matrix).vectors;

  for (let index = 0; index < ids.length; index++) {
    if (state.layers.eigenvectors && index < vectors.length) {
      showLabel(view, ids[index], calculateLineLabelPosition(view, vectors[index], EIGENVECTOR_LABEL_REACH));
    } else {
      hideLabel(ids[index]);
    }
  }
}

/**
 * Places the labels of the column space and the null space.
 */
function updateSubspaceLabels(view, matrix) {
  if (!state.layers.subspaces || calculateRank(matrix) !== 1) {
    hideLabel("column-space-label");
    hideLabel("null-space-label");
    return;
  }

  const columnDirection = findColumnSpaceDirection(matrix);
  const nullDirection = findNullSpaceDirection(matrix);
  showLabel(view, "column-space-label", calculateLineLabelPosition(view, columnDirection, SUBSPACE_LABEL_REACH));
  showLabel(view, "null-space-label", calculateLineLabelPosition(view, nullDirection, SUBSPACE_LABEL_REACH));
}

/**
 * Places every label for the current state.
 */
export function updateLabels(view) {
  const drawnMatrix = getDrawnMatrix();
  const matrix = getCurrentMatrix();

  showLabel(view, "i-hat-label", calculateLabelPosition(view, transformPoint(drawnMatrix, { x: 1, y: 0 })));
  showLabel(view, "j-hat-label", calculateLabelPosition(view, transformPoint(drawnMatrix, { x: 0, y: 1 })));

  if (state.layers.testVector) {
    const image = transformPoint(drawnMatrix, state.testVector);
    showLabel(view, "input-vector-label", calculateLabelPosition(view, state.testVector));
    showLabel(view, "output-vector-label", calculateLabelPosition(view, image));
  } else {
    hideLabel("input-vector-label");
    hideLabel("output-vector-label");
  }

  updateEigenvectorLabels(view, matrix);
  updateSubspaceLabels(view, matrix);
}
