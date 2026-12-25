// Chooses a zoom that shows all arrows of the current mode.
//
// The origin always stays in the middle, so that the picture is easy to
// compare before and after. The graph never zooms during a drag.

import { transformPoint } from "../math/matrix.js";
import { solveSystem } from "../math/system.js";
import { animate, GLIDE_DURATION } from "../motion.js";
import { requestRender } from "../render-loop.js";
import { DEFAULT_PIXELS_PER_UNIT, resetView } from "../view.js";
import { getCurrentMatrix, getStages, state } from "./state.js";

// The space for a label next to an arrow tip, in pixels.
const LABEL_SPACE = 44;

// When even the longest arrow is shorter than this, the graph zooms in.
const SHORTEST_LONG_ARROW = 40;

const FIRST_UNIT = { x: 1, y: 0 };
const SECOND_UNIT = { x: 0, y: 1 };

/**
 * Returns every point that should be visible.
 */
function listPoints() {
  const matrix = getCurrentMatrix();
  if (state.mode === "basis") {
    return [transformPoint(state.basis, FIRST_UNIT), transformPoint(state.basis, SECOND_UNIT), state.testVector];
  }
  if (state.mode === "system") {
    const system = solveSystem(matrix, state.target);
    if (state.systemView === "row") {
      if (system.type === "none") {
        return [];
      }
      return [system.solution];
    }
    const points = [transformPoint(matrix, FIRST_UNIT), transformPoint(matrix, SECOND_UNIT), state.target];
    if (system.type !== "none") {
      points.push(transformPoint(matrix, { x: system.solution.x, y: 0 }));
    }
    return points;
  }

  const stages = [matrix];
  if (state.mode === "compose") {
    stages.splice(0, 1, ...getStages());
  }
  let firstImage = FIRST_UNIT;
  let secondImage = SECOND_UNIT;
  let image = state.testVector;
  const points = [];
  if (state.layers.testVector) {
    points.push(image);
  }
  for (const stage of stages) {
    firstImage = transformPoint(stage, firstImage);
    secondImage = transformPoint(stage, secondImage);
    image = transformPoint(stage, image);
    if (state.layers.testVector) {
      points.push(image);
    }
  }
  return [...points, firstImage, secondImage];
}

/**
 * Returns the largest zoom at which all points are visible, or null when all
 * of them are at the origin.
 */
function calculateFittingZoom(view, points) {
  const halfWidth = view.width / 2 - view.coveredWidth - LABEL_SPACE;
  const halfHeight = view.height / 2 - view.coveredHeight - LABEL_SPACE;
  const farthestX = Math.max(0, ...points.map((point) => Math.abs(point.x)));
  const farthestY = Math.max(0, ...points.map((point) => Math.abs(point.y)));
  if (farthestX === 0 && farthestY === 0) {
    return null;
  }
  return Math.min(halfWidth / farthestX, halfHeight / farthestY);
}

/**
 * Returns the zoom for the current arrows. It is the normal zoom unless an
 * arrow would be outside the graph, or all of them would be too small to see.
 */
function chooseZoom(view, points) {
  const fittingZoom = calculateFittingZoom(view, points);
  if (fittingZoom === null) {
    return DEFAULT_PIXELS_PER_UNIT;
  }
  const longest = Math.max(...points.map((point) => Math.sqrt(point.x * point.x + point.y * point.y)));
  if (longest * DEFAULT_PIXELS_PER_UNIT < SHORTEST_LONG_ARROW) {
    return fittingZoom / 2;
  }
  return Math.min(fittingZoom, DEFAULT_PIXELS_PER_UNIT);
}

/**
 * Returns true when every point is on the graph with space for its label.
 */
function areVisible(view, points) {
  const halfWidth = view.width / 2 - LABEL_SPACE / 2;
  const halfHeight = view.height / 2 - LABEL_SPACE / 2;
  return points.every((point) => {
    const x = Math.abs(point.x - view.centerX) * view.pixelsPerUnit;
    const y = Math.abs(point.y - view.centerY) * view.pixelsPerUnit;
    return x <= halfWidth && y <= halfHeight;
  });
}

/**
 * Centres the origin and shows all arrows. This is the Fit button.
 */
export function fitView(view) {
  const startZoom = view.pixelsPerUnit;
  const startX = view.centerX;
  const startY = view.centerY;
  const zoom = chooseZoom(view, listPoints());
  animate(GLIDE_DURATION, (share) => {
    resetView(view);
    view.centerX = startX * (1 - share);
    view.centerY = startY * (1 - share);
    view.pixelsPerUnit = startZoom * Math.pow(zoom / startZoom, share);
    requestRender();
  });
}

/**
 * Fits the view after typing, a preset or a link. A view that was chosen by
 * hand stays as it is while all arrows are still visible.
 */
export function fitViewIfNeeded(view) {
  if (view.width === 0) {
    return;
  }
  const points = listPoints();
  if (!view.isAutomatic && areVisible(view, points)) {
    return;
  }
  const zoom = chooseZoom(view, points);
  if (view.isAutomatic && view.pixelsPerUnit === zoom) {
    return;
  }
  fitView(view);
}
