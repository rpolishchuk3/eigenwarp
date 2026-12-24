// Functions that draw the grids, axes and arrows on the canvas.
// The arrow labels are HTML elements on top of the canvas, so KaTeX can draw them.

import { formatNumber } from "./math-text.js";
import { calculateDeterminant, transformPoint } from "./matrix.js";
import { mathToScreen, screenToMath } from "./view.js";

const BACKGROUND_COLOR = "#ffffff";
const ORIGINAL_GRID_COLOR = "#e4e7ed";
const AXIS_COLOR = "#6b7280";
const AXIS_LABEL_COLOR = "#5b6272";
const TRANSFORMED_GRID_COLOR = "#a5a0e6";
const TRANSFORMED_AXIS_COLOR = "#5b50c8";

// These two colours match the variables in css/style.css.
const I_HAT_COLOR = "#c2410c";
const J_HAT_COLOR = "#1d4ed8";

// The unit square changes colour when the matrix flips space over.
const AREA_COLOR = "#0f766e";
const FLIPPED_AREA_COLOR = "#be185d";
const AREA_OPACITY = 0.22;

// Do not write the area inside shapes smaller than this many square pixels.
const MIN_LABELED_AREA_IN_PIXELS = 3000;

// How many grid lines to draw on each side of the origin when transformed.
const TRANSFORMED_GRID_SIZE = 60;

const ARROW_HEAD_LENGTH = 16;
const ARROW_HEAD_HALF_WIDTH = 8;
const ARROW_HANDLE_RADIUS = 14;
const ARROW_LABEL_DISTANCE = 28;

/**
 * Draws one full frame: the original grid, the transformed grid on top of it,
 * the transformed unit square if wanted, and the two basis vectors.
 */
export function drawScene(context, view, matrix, isAreaShown) {
  context.fillStyle = BACKGROUND_COLOR;
  context.fillRect(0, 0, view.width, view.height);

  drawOriginalGrid(context, view);
  drawTransformedGrid(context, view, matrix);
  if (isAreaShown) {
    drawUnitSquare(context, view, matrix);
  }
  drawAxisLabels(context, view);

  const iHat = transformPoint(matrix, { x: 1, y: 0 });
  const jHat = transformPoint(matrix, { x: 0, y: 1 });
  drawArrow(context, view, iHat, I_HAT_COLOR);
  drawArrow(context, view, jHat, J_HAT_COLOR);
}

/**
 * Returns true when the line through two pixels can cross the canvas.
 * It checks the distance from the canvas centre to the line.
 */
function isLineVisible(view, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.sqrt(dx * dx + dy * dy);

  // A collapsed line is a single point and has no direction to measure from.
  if (length === 0) {
    return true;
  }

  const toCenterX = view.width / 2 - start.x;
  const toCenterY = view.height / 2 - start.y;

  // This determinant is the area of a parallelogram with the line as its base.
  // Dividing the area by the base gives the height, which is the distance.
  const area = Math.abs(toCenterX * dy - toCenterY * dx);
  const distance = area / length;

  const halfDiagonal = Math.sqrt(view.width * view.width + view.height * view.height) / 2;
  return distance <= halfDiagonal;
}

/**
 * Adds a line between two math points to the current path.
 * Nothing appears on the canvas until the path is stroked.
 */
function addLineToPath(context, view, startPoint, endPoint) {
  const start = mathToScreen(view, startPoint);
  const end = mathToScreen(view, endPoint);

  // Skip lines that are off screen to save drawing time.
  if (isLineVisible(view, start, end)) {
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
  }
}

/**
 * Draws every line in the current path at once.
 */
function strokePath(context, color, lineWidth) {
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
  context.stroke();
}

/**
 * Draws the grid before the transformation, as a fixed reference.
 * Vertical and horizontal lines use separate paths, because a path whose
 * lines cross each other is slower to draw.
 */
function drawOriginalGrid(context, view) {
  const topLeft = screenToMath(view, { x: 0, y: 0 });
  const bottomRight = screenToMath(view, { x: view.width, y: view.height });

  context.beginPath();
  for (let x = Math.ceil(topLeft.x); x <= bottomRight.x; x++) {
    addLineToPath(context, view, { x: x, y: topLeft.y }, { x: x, y: bottomRight.y });
  }
  strokePath(context, ORIGINAL_GRID_COLOR, 1);

  context.beginPath();
  for (let y = Math.ceil(bottomRight.y); y <= topLeft.y; y++) {
    addLineToPath(context, view, { x: topLeft.x, y: y }, { x: bottomRight.x, y: y });
  }
  strokePath(context, ORIGINAL_GRID_COLOR, 1);

  // Draw the axes last so the grid lines do not cover them.
  context.beginPath();
  addLineToPath(context, view, { x: topLeft.x, y: 0 }, { x: bottomRight.x, y: 0 });
  addLineToPath(context, view, { x: 0, y: topLeft.y }, { x: 0, y: bottomRight.y });
  strokePath(context, AXIS_COLOR, 1.5);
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
function drawTransformedGrid(context, view, matrix) {
  context.beginPath();
  for (let x = -TRANSFORMED_GRID_SIZE; x <= TRANSFORMED_GRID_SIZE; x++) {
    addTransformedVerticalLine(context, view, matrix, x);
  }
  strokePath(context, TRANSFORMED_GRID_COLOR, 1);

  context.beginPath();
  for (let y = -TRANSFORMED_GRID_SIZE; y <= TRANSFORMED_GRID_SIZE; y++) {
    addTransformedHorizontalLine(context, view, matrix, y);
  }
  strokePath(context, TRANSFORMED_GRID_COLOR, 1);

  // Draw the two moved axes again on top, thicker and darker.
  context.beginPath();
  addTransformedVerticalLine(context, view, matrix, 0);
  addTransformedHorizontalLine(context, view, matrix, 0);
  strokePath(context, TRANSFORMED_AXIS_COLOR, 2);
}

/**
 * Draws the unit square after the matrix has moved it.
 * Its area is the absolute value of the determinant.
 */
function drawUnitSquare(context, view, matrix) {
  const origin = mathToScreen(view, { x: 0, y: 0 });
  const iHatTip = mathToScreen(view, transformPoint(matrix, { x: 1, y: 0 }));
  const farCorner = mathToScreen(view, transformPoint(matrix, { x: 1, y: 1 }));
  const jHatTip = mathToScreen(view, transformPoint(matrix, { x: 0, y: 1 }));

  const determinant = calculateDeterminant(matrix);
  let color = AREA_COLOR;
  if (determinant < 0) {
    color = FLIPPED_AREA_COLOR;

    // Dash the border too, so the flip does not depend on seeing colour.
    context.setLineDash([8, 6]);
  }

  context.beginPath();
  context.moveTo(origin.x, origin.y);
  context.lineTo(iHatTip.x, iHatTip.y);
  context.lineTo(farCorner.x, farCorner.y);
  context.lineTo(jHatTip.x, jHatTip.y);
  context.closePath();

  context.globalAlpha = AREA_OPACITY;
  context.fillStyle = color;
  context.fill();
  context.globalAlpha = 1;
  strokePath(context, color, 2);
  context.setLineDash([]);

  // One unit of area covers pixelsPerUnit * pixelsPerUnit pixels.
  const area = Math.abs(determinant);
  const areaInPixels = area * view.pixelsPerUnit * view.pixelsPerUnit;
  if (areaInPixels >= MIN_LABELED_AREA_IN_PIXELS) {
    const centerX = (origin.x + farCorner.x) / 2;
    const centerY = (origin.y + farCorner.y) / 2;
    context.font = "600 13px Inter, system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    drawOutlinedText(context, "area " + formatNumber(area), centerX, centerY, color);
  }
}

/**
 * Draws text with a white outline so it stays readable on top of grid lines.
 */
function drawOutlinedText(context, text, x, y, color) {
  context.strokeStyle = BACKGROUND_COLOR;
  context.lineWidth = 4;
  context.lineJoin = "round";
  context.strokeText(text, x, y);
  context.fillStyle = color;
  context.fillText(text, x, y);
}

/**
 * Writes the numbers along the x and y axes.
 */
function drawAxisLabels(context, view) {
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
      drawOutlinedText(context, String(x), pixel.x, pixel.y + 6, AXIS_LABEL_COLOR);
    }
  }

  context.textAlign = "right";
  context.textBaseline = "middle";
  const firstY = Math.ceil(bottomRight.y / labelStep) * labelStep;
  for (let y = firstY; y <= topLeft.y; y = y + labelStep) {
    if (y !== 0) {
      const pixel = mathToScreen(view, { x: 0, y: y });
      drawOutlinedText(context, String(y), pixel.x - 8, pixel.y, AXIS_LABEL_COLOR);
    }
  }
}

/**
 * Draws an arrow from the origin to a math point.
 */
function drawArrow(context, view, tipPoint, color) {
  const origin = mathToScreen(view, { x: 0, y: 0 });
  const tip = mathToScreen(view, tipPoint);

  // Draw a pale circle at the tip to show that it can be dragged.
  context.globalAlpha = 0.2;
  context.fillStyle = color;
  context.beginPath();
  context.arc(tip.x, tip.y, ARROW_HANDLE_RADIUS, 0, 2 * Math.PI);
  context.fill();
  context.globalAlpha = 1;

  const dx = tip.x - origin.x;
  const dy = tip.y - origin.y;
  const length = Math.sqrt(dx * dx + dy * dy);

  // A zero length arrow has no direction, so there is no body to draw.
  if (length > 0) {
    drawArrowBody(context, origin, tip, dx / length, dy / length, length, color);
  }
}

/**
 * Returns the pixel position for an arrow label, just past the arrow tip.
 */
export function calculateLabelPosition(view, tipPoint) {
  const origin = mathToScreen(view, { x: 0, y: 0 });
  const tip = mathToScreen(view, tipPoint);
  const dx = tip.x - origin.x;
  const dy = tip.y - origin.y;
  const length = Math.sqrt(dx * dx + dy * dy);

  if (length === 0) {
    return tip;
  }
  return {
    x: tip.x + (dx / length) * ARROW_LABEL_DISTANCE,
    y: tip.y + (dy / length) * ARROW_LABEL_DISTANCE,
  };
}

/**
 * Draws the line and the triangular head of an arrow.
 * The direction must have length 1.
 */
function drawArrowBody(context, origin, tip, directionX, directionY, length, color) {
  // Shrink the head on short arrows so it is never longer than the arrow.
  let headLength = ARROW_HEAD_LENGTH;
  let headHalfWidth = ARROW_HEAD_HALF_WIDTH;
  if (length < ARROW_HEAD_LENGTH) {
    headLength = length;
    headHalfWidth = length / 2;
  }

  const headBaseX = tip.x - directionX * headLength;
  const headBaseY = tip.y - directionY * headLength;

  // Stop the line at the head so it does not stick out past the tip.
  context.strokeStyle = color;
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(origin.x, origin.y);
  context.lineTo(headBaseX, headBaseY);
  context.stroke();

  // The vector (-directionY, directionX) is perpendicular to the arrow.
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(tip.x, tip.y);
  context.lineTo(headBaseX - directionY * headHalfWidth, headBaseY + directionX * headHalfWidth);
  context.lineTo(headBaseX + directionY * headHalfWidth, headBaseY - directionX * headHalfWidth);
  context.closePath();
  context.fill();
}
