// Draws one full frame: the grids, the axes, the layers and the arrows.
// The labels are HTML elements on top of the canvas, so KaTeX can draw them.

import { COLORS } from "./colors.js";
import { transformPoint } from "./matrix.js";
import {
  drawEigenvectorLines,
  drawSubspaces,
  drawTestVector,
  drawUnitCircle,
  drawUnitSquare,
} from "./overlays.js";
import { addLineToPath, drawArrow, drawHandle, drawOutlinedText, strokePath } from "./shapes.js";
import { mathToScreen, screenToMath } from "./view.js";

// How many grid lines to draw on each side of the origin when transformed.
const TRANSFORMED_GRID_SIZE = 60;

/**
 * Draws one full frame.
 *
 * matrix is the matrix A from the panel. drawnMatrix is the matrix on the way
 * from I to A during the animation. layers says which optional parts to show.
 */
export function drawScene(context, view, scene) {
  const { matrix, drawnMatrix, testVector, layers } = scene;

  context.fillStyle = COLORS.graphBackground;
  context.fillRect(0, 0, view.width, view.height);

  drawOriginalGrid(context, view);
  if (layers.grid) {
    drawTransformedGrid(context, view, drawnMatrix);
  }
  if (layers.area) {
    drawUnitSquare(context, view, drawnMatrix);
  }
  drawAxisLabels(context, view);

  // These lines belong to A itself, so they stay still during the animation.
  if (layers.subspaces) {
    drawSubspaces(context, view, matrix);
  }
  if (layers.eigenvectors) {
    drawEigenvectorLines(context, view, matrix);
  }

  if (layers.circle) {
    drawUnitCircle(context, view, drawnMatrix);
  }

  const iHat = transformPoint(drawnMatrix, { x: 1, y: 0 });
  const jHat = transformPoint(drawnMatrix, { x: 0, y: 1 });
  drawHandle(context, view, iHat, COLORS.iHat);
  drawArrow(context, view, iHat, COLORS.iHat);
  drawHandle(context, view, jHat, COLORS.jHat);
  drawArrow(context, view, jHat, COLORS.jHat);

  if (layers.testVector) {
    drawTestVector(context, view, drawnMatrix, testVector);
  }
}

/**
 * Draws the grid before the transformation, as a fixed reference.
 * Vertical and horizontal lines use separate paths, because a path whose
 * lines cross each other is slower to draw.
 */
export function drawOriginalGrid(context, view) {
  const topLeft = screenToMath(view, { x: 0, y: 0 });
  const bottomRight = screenToMath(view, { x: view.width, y: view.height });

  context.beginPath();
  for (let x = Math.ceil(topLeft.x); x <= bottomRight.x; x++) {
    addLineToPath(context, view, { x: x, y: topLeft.y }, { x: x, y: bottomRight.y });
  }
  strokePath(context, COLORS.originalGrid, 1);

  context.beginPath();
  for (let y = Math.ceil(bottomRight.y); y <= topLeft.y; y++) {
    addLineToPath(context, view, { x: topLeft.x, y: y }, { x: bottomRight.x, y: y });
  }
  strokePath(context, COLORS.originalGrid, 1);

  // Draw the axes last so the grid lines do not cover them.
  context.beginPath();
  addLineToPath(context, view, { x: topLeft.x, y: 0 }, { x: bottomRight.x, y: 0 });
  addLineToPath(context, view, { x: 0, y: topLeft.y }, { x: 0, y: bottomRight.y });
  strokePath(context, COLORS.axis, 1.5);
}

/**
 * Adds the vertical line at the given x, after the matrix has moved it.
 * A matrix keeps lines straight, so moving the two ends of a line is enough.
 */
function addTransformedVerticalLine(context, view, matrix, x) {
  const bottom = transformPoint(matrix, { x: x, y: -TRANSFORMED_GRID_SIZE });
  const top = transformPoint(matrix, { x: x, y: TRANSFORMED_GRID_SIZE });
  addLineToPath(context, view, bottom, top);
}

/**
 * Adds the horizontal line at the given y, after the matrix has moved it.
 */
function addTransformedHorizontalLine(context, view, matrix, y) {
  const left = transformPoint(matrix, { x: -TRANSFORMED_GRID_SIZE, y: y });
  const right = transformPoint(matrix, { x: TRANSFORMED_GRID_SIZE, y: y });
  addLineToPath(context, view, left, right);
}

/**
 * Draws the same grid after the matrix has moved every point.
 */
export function drawTransformedGrid(context, view, matrix) {
  context.beginPath();
  for (let x = -TRANSFORMED_GRID_SIZE; x <= TRANSFORMED_GRID_SIZE; x++) {
    addTransformedVerticalLine(context, view, matrix, x);
  }
  strokePath(context, COLORS.transformedGrid, 1);

  context.beginPath();
  for (let y = -TRANSFORMED_GRID_SIZE; y <= TRANSFORMED_GRID_SIZE; y++) {
    addTransformedHorizontalLine(context, view, matrix, y);
  }
  strokePath(context, COLORS.transformedGrid, 1);

  // Draw the two moved axes again on top, thicker and darker.
  context.beginPath();
  addTransformedVerticalLine(context, view, matrix, 0);
  addTransformedHorizontalLine(context, view, matrix, 0);
  strokePath(context, COLORS.transformedAxis, 2);
}

/**
 * Writes the numbers along the x and y axes.
 */
export function drawAxisLabels(context, view) {
  const topLeft = screenToMath(view, { x: 0, y: 0 });
  const bottomRight = screenToMath(view, { x: view.width, y: view.height });

  // Skip some numbers when zoomed out so they do not overlap.
  let labelStep = 1;
  if (view.pixelsPerUnit < 45) {
    labelStep = 2;
  }

  context.font = "13px Inter, system-ui, sans-serif";

  context.textAlign = "center";
  context.textBaseline = "top";
  const firstX = Math.ceil(topLeft.x / labelStep) * labelStep;
  for (let x = firstX; x <= bottomRight.x; x = x + labelStep) {
    if (x !== 0) {
      const pixel = mathToScreen(view, { x: x, y: 0 });
      drawOutlinedText(context, String(x), pixel.x, pixel.y + 6, COLORS.mutedText);
    }
  }

  context.textAlign = "right";
  context.textBaseline = "middle";
  const firstY = Math.ceil(bottomRight.y / labelStep) * labelStep;
  for (let y = firstY; y <= topLeft.y; y = y + labelStep) {
    if (y !== 0) {
      const pixel = mathToScreen(view, { x: 0, y: y });
      drawOutlinedText(context, String(y), pixel.x - 8, pixel.y, COLORS.mutedText);
    }
  }
}
