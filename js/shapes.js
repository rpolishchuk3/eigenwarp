// Basic shapes that the other drawing files are built from.

import { clipLine } from "./clipping.js";
import { COLORS } from "./colors.js";
import { mathToScreen } from "./view.js";

const ARROW_HEAD_LENGTH = 16;
const ARROW_HEAD_HALF_WIDTH = 8;
const ARROW_HANDLE_RADIUS = 14;
const ARROW_LABEL_DISTANCE = 28;

/**
 * Adds a line between two math points to the current path.
 * Nothing appears on the canvas until the path is stroked.
 */
export function addLineToPath(context, view, startPoint, endPoint) {
  const visibleLine = clipLine(view, mathToScreen(view, startPoint), mathToScreen(view, endPoint));
  if (visibleLine !== null) {
    context.moveTo(visibleLine.start.x, visibleLine.start.y);
    context.lineTo(visibleLine.end.x, visibleLine.end.y);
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
 * Draws text on a rounded box in the background colour, so that grid lines
 * never run through it. The box is almost opaque.
 */
export function drawTextOnPill(context, text, x, y, color) {
  const PADDING = 4;
  const TEXT_HEIGHT = 14;
  const width = context.measureText(text).width;

  // Find the top left corner of the text from its alignment.
  let left = x - width / 2;
  if (context.textAlign === "right") {
    left = x - width;
  }
  let top = y - 1;
  if (context.textBaseline === "middle") {
    top = y - TEXT_HEIGHT / 2;
  }

  context.globalAlpha = 0.85;
  context.fillStyle = COLORS.graphBackground;
  context.beginPath();
  context.roundRect(left - PADDING, top - 1, width + 2 * PADDING, TEXT_HEIGHT + 2, PADDING);
  context.fill();
  context.globalAlpha = 1;
  context.fillStyle = color;
  context.fillText(text, x, y);
}

/**
 * Draws a pale circle around an arrow tip to show that it can be dragged.
 * The tip under the pointer also gets a ring.
 */
export function drawHandle(context, view, tipPoint, color, isHovered = false) {
  const tip = mathToScreen(view, tipPoint);
  context.beginPath();
  context.arc(tip.x, tip.y, ARROW_HANDLE_RADIUS, 0, 2 * Math.PI);
  context.globalAlpha = 0.2;
  context.fillStyle = color;
  context.fill();
  if (isHovered) {
    context.globalAlpha = 0.7;
    strokePath(context, color, 2);
  }
  context.globalAlpha = 1;
}

/**
 * Draws an arrow from the origin to a math point. Input vectors have a hollow
 * head, because x and Ax share one colour.
 */
export function drawArrow(context, view, tipPoint, color, hasHollowHead = false) {
  const origin = mathToScreen(view, { x: 0, y: 0 });
  const tip = mathToScreen(view, tipPoint);

  const dx = tip.x - origin.x;
  const dy = tip.y - origin.y;
  const length = Math.sqrt(dx * dx + dy * dy);

  // A zero length arrow has no direction, so there is no body to draw.
  if (length > 0) {
    drawArrowBody(context, view, origin, tip, dx / length, dy / length, length, color, hasHollowHead);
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
function drawArrowBody(context, view, origin, tip, directionX, directionY, length, color, hasHollowHead) {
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
  const visibleLine = clipLine(view, origin, { x: headBaseX, y: headBaseY });
  if (visibleLine !== null) {
    context.beginPath();
    context.moveTo(visibleLine.start.x, visibleLine.start.y);
    context.lineTo(visibleLine.end.x, visibleLine.end.y);
    context.stroke();
  }

  // The vector (-directionY, directionX) is perpendicular to the arrow.
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(tip.x, tip.y);
  context.lineTo(headBaseX - directionY * headHalfWidth, headBaseY + directionX * headHalfWidth);
  context.lineTo(headBaseX + directionY * headHalfWidth, headBaseY - directionX * headHalfWidth);
  context.closePath();
  if (hasHollowHead) {
    context.fillStyle = COLORS.graphBackground;
    context.fill();
    strokePath(context, color, 2.5);
  } else {
    context.fill();
  }
}
