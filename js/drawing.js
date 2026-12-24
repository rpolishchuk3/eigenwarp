// Draws the two grids and the numbers on the axes.

import { COLORS } from "./colors.js";
import { addEndlessLine, addParallelLines, calculateGridStep, formatAxisNumber, listMultiples } from "./grid.js";
import { transformPoint } from "./math/matrix.js";
import { drawTextOnPill, strokePath } from "./shapes.js";
import { mathToScreen, screenToMath } from "./view.js";

const ORIGIN = { x: 0, y: 0 };
const I_HAT = { x: 1, y: 0 };
const J_HAT = { x: 0, y: 1 };

// The smallest distance between two numbers on an axis, and the smallest gap
// between the end of one and the start of the next, in pixels.
const MIN_LABEL_SPACING = 45;
const MIN_LABEL_GAP = 14;

// Moved grid lines get fainter when they are closer together than this.
const RELAXED_GRID_SPACING = 60;
const CROWDED_GRID_OPACITY = 0.45;

/**
 * Draws the grid before the transformation, as a fixed reference.
 * Vertical and horizontal lines use separate paths, because a path whose
 * lines cross each other is slower to draw.
 */
export function drawOriginalGrid(context, view) {
  const step = calculateGridStep(view);

  context.beginPath();
  addParallelLines(context, view, I_HAT, J_HAT, step);
  strokePath(context, COLORS.originalGrid, 1);

  context.beginPath();
  addParallelLines(context, view, J_HAT, I_HAT, step);
  strokePath(context, COLORS.originalGrid, 1);

  // Draw the axes last so the grid lines do not cover them.
  context.beginPath();
  addEndlessLine(context, view, ORIGIN, I_HAT);
  addEndlessLine(context, view, ORIGIN, J_HAT);
  strokePath(context, COLORS.axis, 1.5);
}

/**
 * Returns the opacity for grid lines with this many pixels between them.
 * Crowded lines are fainter, so they do not hide the arrows.
 */
function calculateGridOpacity(spacing) {
  const crowding = 1 - Math.min(spacing / RELAXED_GRID_SPACING, 1);
  return 1 - (1 - CROWDED_GRID_OPACITY) * crowding;
}

/**
 * Draws the same grid after the matrix has moved every point.
 */
export function drawTransformedGrid(context, view, matrix) {
  const step = calculateGridStep(view);
  const firstColumn = transformPoint(matrix, I_HAT);
  const secondColumn = transformPoint(matrix, J_HAT);

  context.beginPath();
  context.globalAlpha = calculateGridOpacity(addParallelLines(context, view, firstColumn, secondColumn, step));
  strokePath(context, COLORS.transformedGrid, 1);

  context.beginPath();
  context.globalAlpha = calculateGridOpacity(addParallelLines(context, view, secondColumn, firstColumn, step));
  strokePath(context, COLORS.transformedGrid, 1);
  context.globalAlpha = 1;

  // Draw the two moved axes on top, thicker and darker.
  context.beginPath();
  addEndlessLine(context, view, ORIGIN, firstColumn);
  addEndlessLine(context, view, ORIGIN, secondColumn);
  strokePath(context, COLORS.transformedAxis, 2);
}

/**
 * Returns the distance in units between two numbers on an axis.
 * It skips some grid lines when the numbers would touch each other.
 */
function calculateLabelStep(context, view, gridStep, minimum, maximum) {
  const widestText = Math.max(
    context.measureText(formatAxisNumber(minimum, gridStep)).width,
    context.measureText(formatAxisNumber(maximum, gridStep)).width
  );
  const neededSpace = Math.max(MIN_LABEL_SPACING, widestText + MIN_LABEL_GAP);

  let labelStep = gridStep;
  while (labelStep * view.pixelsPerUnit < neededSpace) {
    labelStep = labelStep * 2;
  }
  return labelStep;
}

/**
 * Writes the numbers along the x and y axes. When an axis is off screen, its
 * numbers stay at the edge of the canvas.
 */
export function drawAxisLabels(context, view) {
  context.font = "13px Inter, system-ui, sans-serif";
  const topLeft = screenToMath(view, { x: 0, y: 0 });
  const bottomRight = screenToMath(view, { x: view.width, y: view.height });
  const origin = mathToScreen(view, ORIGIN);
  const gridStep = calculateGridStep(view);

  context.textAlign = "center";
  context.textBaseline = "top";
  const numbersY = Math.min(Math.max(origin.y + 6, 6), view.height - view.coveredHeight - 20);
  const stepX = calculateLabelStep(context, view, gridStep, topLeft.x, bottomRight.x);
  for (const x of listMultiples(stepX, topLeft.x, bottomRight.x)) {
    if (x !== 0) {
      const pixel = mathToScreen(view, { x: x, y: 0 });
      drawTextOnPill(context, formatAxisNumber(x, gridStep), pixel.x, numbersY, COLORS.mutedText);
    }
  }

  context.textAlign = "right";
  context.textBaseline = "middle";
  let stepY = gridStep;
  if (stepY * view.pixelsPerUnit < MIN_LABEL_SPACING) {
    stepY = stepY * 2;
  }
  for (const y of listMultiples(stepY, bottomRight.y, topLeft.y)) {
    if (y !== 0) {
      const text = formatAxisNumber(y, gridStep);
      const pixel = mathToScreen(view, { x: 0, y: y });
      const leftmostX = context.measureText(text).width + 8;
      const numbersX = Math.min(Math.max(origin.x - 8, leftmostX), view.width - view.coveredWidth - 8);
      drawTextOnPill(context, text, numbersX, pixel.y, COLORS.mutedText);
    }
  }
}
