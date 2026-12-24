// The optional layers on top of the grid. The layer checkboxes turn them on.

import { clipPolygon } from "./clipping.js";
import { COLORS } from "./colors.js";
import { calculateEigen } from "./eigen.js";
import { getVisibleCorners } from "./grid.js";
import { formatNumber } from "./math-text.js";
import { calculateDeterminant, invertMatrix, transformPoint } from "./matrix.js";
import { addLineToPath, drawArrow, drawHandle, drawOutlinedText, strokePath } from "./shapes.js";
import { calculateRank, findColumnSpaceDirection, findNullSpaceDirection } from "./subspaces.js";
import { calculateLength, subtractVectors } from "./vector.js";
import { mathToScreen } from "./view.js";

const AREA_OPACITY = 0.22;

// Do not write the area inside shapes smaller than this many square pixels.
const MIN_LABELED_AREA_IN_PIXELS = 3000;

const CIRCLE_SEGMENTS = 360;

/**
 * Draws the unit square after the matrix has moved it.
 * Its area is the absolute value of the determinant.
 */
export function drawUnitSquare(context, view, matrix) {
  const origin = mathToScreen(view, { x: 0, y: 0 });
  const iHatTip = mathToScreen(view, transformPoint(matrix, { x: 1, y: 0 }));
  const farCorner = mathToScreen(view, transformPoint(matrix, { x: 1, y: 1 }));
  const jHatTip = mathToScreen(view, transformPoint(matrix, { x: 0, y: 1 }));

  const determinant = calculateDeterminant(matrix);

  // The unit square changes colour when the matrix flips space over.
  let color = COLORS.area;
  if (determinant < 0) {
    color = COLORS.flippedArea;

    // Dash the border too, so the flip does not depend on seeing colour.
    context.setLineDash([8, 6]);
  }

  context.beginPath();
  for (const corner of clipPolygon(view, [origin, iHatTip, farCorner, jHatTip])) {
    context.lineTo(corner.x, corner.y);
  }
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
    drawOutlinedText(context, "area " + formatNumber(area), centerX, centerY, COLORS.text);
  }
}

/**
 * Returns the part of the unit circle that is on screen after the matrix has
 * moved it, as a start and an end angle. Returns null when no part is.
 *
 * Drawing only this part keeps the curve smooth at every zoom level.
 */
function findVisibleAngles(view, matrix) {
  const fullCircle = { start: 0, end: 2 * Math.PI };
  const inverse = invertMatrix(matrix);
  if (inverse === null) {
    return fullCircle;
  }

  // The inverse shows which points end up on the screen. They all lie within
  // the radius around this centre.
  const center = transformPoint(inverse, { x: view.centerX, y: view.centerY });
  let radius = 0;
  for (const corner of getVisibleCorners(view)) {
    radius = Math.max(radius, calculateLength(subtractVectors(transformPoint(inverse, corner), center)));
  }
  if (radius > 0.5) {
    return fullCircle;
  }
  if (Math.abs(calculateLength(center) - 1) > radius) {
    return null;
  }

  // The visible arc is shorter than this, because the radius is small.
  const middle = Math.atan2(center.y, center.x);
  return { start: middle - 2 * radius, end: middle + 2 * radius };
}

/**
 * Adds the unit circle, moved by the matrix, to the current path.
 */
function addCircleToPath(context, view, matrix) {
  const angles = findVisibleAngles(view, matrix);
  if (angles === null) {
    return;
  }

  for (let step = 0; step <= CIRCLE_SEGMENTS; step++) {
    const angle = angles.start + (step / CIRCLE_SEGMENTS) * (angles.end - angles.start);
    const circlePoint = { x: Math.cos(angle), y: Math.sin(angle) };
    const pixel = mathToScreen(view, transformPoint(matrix, circlePoint));
    context.lineTo(pixel.x, pixel.y);
  }
}

/**
 * Draws the unit circle and the ellipse that the matrix turns it into.
 */
export function drawUnitCircle(context, view, matrix) {
  context.beginPath();
  addCircleToPath(context, view, { a: 1, b: 0, c: 0, d: 1 });
  strokePath(context, COLORS.axis, 1.5);

  context.beginPath();
  addCircleToPath(context, view, matrix);
  strokePath(context, COLORS.text, 2);
}

/**
 * Draws a line through the origin that runs off both sides of the graph.
 */
export function drawLongLine(context, view, direction, color, lineWidth) {
  const length = calculateLength(direction);
  const reach = 2 * (Math.abs(view.centerX) + Math.abs(view.centerY) + (view.width + view.height) / view.pixelsPerUnit);
  const end = {
    x: (direction.x / length) * reach,
    y: (direction.y / length) * reach,
  };

  // Draw both halves from the origin, so dashes stay in place while panning.
  const origin = { x: 0, y: 0 };
  context.beginPath();
  addLineToPath(context, view, origin, end);
  addLineToPath(context, view, origin, { x: -end.x, y: -end.y });
  strokePath(context, color, lineWidth);
}

/**
 * Draws the lines that the matrix keeps in place.
 */
export function drawEigenvectorLines(context, view, matrix) {
  const eigen = calculateEigen(matrix);
  for (const vector of eigen.vectors) {
    drawLongLine(context, view, vector, COLORS.eigenvector, 3);
  }
}

/**
 * Draws the column space and the null space when they are lines.
 * With rank 2 or 0, each one is the whole plane or only the origin.
 */
export function drawSubspaces(context, view, matrix) {
  if (calculateRank(matrix) !== 1) {
    return;
  }

  drawLongLine(context, view, findColumnSpaceDirection(matrix), COLORS.columnSpace, 4);

  // Dash the null space, because it shows points before the matrix moves them.
  context.setLineDash([10, 8]);
  drawLongLine(context, view, findNullSpaceDirection(matrix), COLORS.nullSpace, 3);
  context.setLineDash([]);
}

/**
 * Splits Ax into the part along the first column and the full sum.
 * This is the rule Ax = x1 * (first column) + x2 * (second column).
 */
function splitImage(matrix, testVector) {
  const alongIHat = {
    x: testVector.x * matrix.a,
    y: testVector.x * matrix.c,
  };
  const alongJHat = {
    x: testVector.y * matrix.b,
    y: testVector.y * matrix.d,
  };
  return {
    alongIHat: alongIHat,
    sum: { x: alongIHat.x + alongJHat.x, y: alongIHat.y + alongJHat.y },
  };
}

/**
 * Draws the test vector x and its image Ax.
 * The dashed lines show Ax as x1 copies of i-hat plus x2 copies of j-hat.
 */
export function drawTestVector(context, view, matrix, testVector) {
  const origin = { x: 0, y: 0 };
  const parts = splitImage(matrix, testVector);

  context.setLineDash([7, 5]);
  context.beginPath();
  addLineToPath(context, view, origin, parts.alongIHat);
  strokePath(context, COLORS.iHat, 2.5);
  context.beginPath();
  addLineToPath(context, view, parts.alongIHat, parts.sum);
  strokePath(context, COLORS.jHat, 2.5);
  context.setLineDash([]);

  // Draw the shorter arrow last, so it stays visible when both line up.
  const inputLengthSquared = testVector.x * testVector.x + testVector.y * testVector.y;
  const outputLengthSquared = parts.sum.x * parts.sum.x + parts.sum.y * parts.sum.y;
  if (inputLengthSquared > outputLengthSquared) {
    drawArrow(context, view, testVector, COLORS.inputVector);
    drawArrow(context, view, parts.sum, COLORS.outputVector);
  } else {
    drawArrow(context, view, parts.sum, COLORS.outputVector);
    drawArrow(context, view, testVector, COLORS.inputVector);
  }
  drawHandle(context, view, testVector, COLORS.inputVector);
}
