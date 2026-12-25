// The optional layers on top of the grid. The layer checkboxes turn them on.

import { clipPolygon } from "./clipping.js";
import { COLORS } from "./colors.js";
import { calculateEigen } from "./math/eigen.js";
import { addEndlessLine, getVisibleCorners } from "./grid.js";
import { formatNumber } from "./number-format.js";
import { calculateDeterminant, invertMatrix, transformPoint } from "./math/matrix.js";
import { addLineToPath, drawArrow, drawOutlinedText, strokePath } from "./shapes.js";
import { calculateRank, findColumnSpaceDirection, findNullSpaceDirection } from "./math/subspaces.js";
import { addVectors, calculateLength, scaleVector, subtractVectors } from "./math/vector.js";
import { mathToScreen } from "./view.js";

const AREA_OPACITY = 0.12;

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
export function drawEigenvectorLines(context, view, matrix, opacity = 1) {
  const eigen = calculateEigen(matrix);
  context.globalAlpha = opacity;
  for (const vector of eigen.vectors) {
    drawLongLine(context, view, vector, COLORS.eigenvector, 3);
  }
  context.globalAlpha = 1;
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
 * Draws a dashed path that adds up copies of two columns. It goes along the
 * first column, and then along the second one.
 */
export function drawCombination(context, view, matrix, factors) {
  const origin = { x: 0, y: 0 };
  const alongFirst = scaleVector({ x: matrix.a, y: matrix.c }, factors.x);
  const alongSecond = scaleVector({ x: matrix.b, y: matrix.d }, factors.y);
  const sum = addVectors(alongFirst, alongSecond);

  context.setLineDash([7, 5]);
  context.beginPath();
  addLineToPath(context, view, origin, alongFirst);
  addLineToPath(context, view, alongSecond, sum);
  strokePath(context, COLORS.iHat, 2.5);
  context.beginPath();
  addLineToPath(context, view, origin, alongSecond);
  addLineToPath(context, view, alongFirst, sum);
  strokePath(context, COLORS.jHat, 2.5);
  context.setLineDash([]);
}

/**
 * Draws the dotted line of all points that a rank 1 matrix sends to the same
 * place as the given point.
 */
export function drawSolutionLine(context, view, matrix, point) {
  context.setLineDash([2, 6]);
  context.beginPath();
  addEndlessLine(context, view, point, findNullSpaceDirection(matrix));
  strokePath(context, COLORS.nullSpace, 2.5);
  context.setLineDash([]);
}

/**
 * Draws the test vector x and its image Ax.
 * The dashed lines show Ax as x1 copies of i-hat plus x2 copies of j-hat.
 */
export function drawTestVector(context, view, matrix, testVector) {
  const image = transformPoint(matrix, testVector);
  drawCombination(context, view, matrix, testVector);

  // Draw the shorter arrow last, so it stays visible when both line up.
  if (calculateLength(testVector) > calculateLength(image)) {
    drawArrow(context, view, testVector, COLORS.inputVector, true);
    drawArrow(context, view, image, COLORS.outputVector);
  } else {
    drawArrow(context, view, image, COLORS.outputVector);
    drawArrow(context, view, testVector, COLORS.inputVector, true);
  }
}
