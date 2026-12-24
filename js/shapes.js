// Basic shapes that the other drawing files are built from.

import { COLORS } from "./colors.js";
import { mathToScreen } from "./view.js";

const ARROW_HEAD_LENGTH = 16;
const ARROW_HEAD_HALF_WIDTH = 8;
const ARROW_HANDLE_RADIUS = 14;
const ARROW_LABEL_DISTANCE = 28;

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
export function addLineToPath(context, view, startPoint, endPoint) {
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
export function strokePath(context, color, lineWidth) {
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
  context.stroke();
}

/**
 * Draws text with an outline in the background colour so it stays readable on top of grid lines.
 */
export function drawOutlinedText(context, text, x, y, color) {
  context.strokeStyle = COLORS.graphBackground;
  context.lineWidth = 4;
  context.lineJoin = "round";
  context.strokeText(text, x, y);
  context.fillStyle = color;
  context.fillText(text, x, y);
}

/**
 * Draws a pale circle around an arrow tip to show that it can be dragged.
 */
export function drawHandle(context, view, tipPoint, color) {
  const tip = mathToScreen(view, tipPoint);
  context.globalAlpha = 0.2;
  context.fillStyle = color;
  context.beginPath();
  context.arc(tip.x, tip.y, ARROW_HANDLE_RADIUS, 0, 2 * Math.PI);
  context.fill();
  context.globalAlpha = 1;
}

/**
 * Draws an arrow from the origin to a math point.
 */
export function drawArrow(context, view, tipPoint, color) {
  const origin = mathToScreen(view, { x: 0, y: 0 });
  const tip = mathToScreen(view, tipPoint);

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
