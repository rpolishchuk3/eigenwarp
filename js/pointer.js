// Dragging and zooming on the graph with a mouse, trackpad or finger.

import { transformPoint } from "./matrix.js";
import { requestRender } from "./render-loop.js";
import { getCurrentMatrix, getDrawnMatrix, setMatrix, state } from "./state.js";
import { mathToScreen, panView, screenToMath, zoomView } from "./view.js";

// How close in pixels the pointer must be to an arrow tip to grab it.
const GRAB_DISTANCE = 24;

// Dragged tips move in steps of 1 / 10 so the numbers stay tidy.
const SNAP_STEPS_PER_UNIT = 10;

const WHEEL_ZOOM_SPEED = 0.002;
const PINCH_ZOOM_SPEED = 0.01;

let canvas = null;
let view = null;
let lastPointerPixel = { x: 0, y: 0 };

/**
 * Returns the pointer position in pixels from the canvas top left corner.
 */
function getPointerPixel(event) {
  return { x: event.offsetX, y: event.offsetY };
}

/**
 * Returns the distance in pixels between two screen positions.
 */
function calculateDistance(first, second) {
  const dx = first.x - second.x;
  const dy = first.y - second.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Returns every arrow tip that can be dragged right now.
 */
function getDraggableTips() {
  const matrix = getDrawnMatrix();
  const tips = [
    { name: "iHat", point: transformPoint(matrix, { x: 1, y: 0 }) },
    { name: "jHat", point: transformPoint(matrix, { x: 0, y: 1 }) },
  ];
  if (state.layers.testVector) {
    tips.push({ name: "testVector", point: state.testVector });
  }
  return tips;
}

/**
 * Returns the name of what a drag starting at this pixel should move.
 */
function findDragTarget(pixel) {
  let closestName = "view";
  let closestDistance = GRAB_DISTANCE;

  for (const tip of getDraggableTips()) {
    const distance = calculateDistance(pixel, mathToScreen(view, tip.point));
    if (distance < closestDistance) {
      closestName = tip.name;
      closestDistance = distance;
    }
  }
  return closestName;
}

/**
 * Rounds a coordinate to the nearest snap step.
 */
function snapToStep(value) {
  return Math.round(value * SNAP_STEPS_PER_UNIT) / SNAP_STEPS_PER_UNIT;
}

/**
 * Moves the tip of the dragged arrow to the pointer.
 */
function moveArrowTip(arrowName, pixel) {
  const point = screenToMath(view, pixel);
  const newTip = { x: snapToStep(point.x), y: snapToStep(point.y) };

  if (arrowName === "testVector") {
    state.testVector = newTip;
    return;
  }

  // The tips of i-hat and j-hat are the two columns of the matrix.
  const newMatrix = getCurrentMatrix();
  if (arrowName === "iHat") {
    newMatrix.a = newTip.x;
    newMatrix.c = newTip.y;
  } else {
    newMatrix.b = newTip.x;
    newMatrix.d = newTip.y;
  }
  setMatrix(newMatrix);
}

/**
 * Shows a hand cursor when the pointer is over something that can be dragged.
 */
function updateCursor(pixel) {
  if (state.dragTarget !== "none") {
    canvas.style.cursor = "grabbing";
  } else if (findDragTarget(pixel) !== "view") {
    canvas.style.cursor = "grab";
  } else {
    canvas.style.cursor = "default";
  }
}

function handlePointerDown(event) {
  const pixel = getPointerPixel(event);
  state.dragTarget = findDragTarget(pixel);
  lastPointerPixel = pixel;

  // Keep receiving move events even if the pointer leaves the canvas.
  canvas.setPointerCapture(event.pointerId);
  updateCursor(pixel);
}

function handlePointerMove(event) {
  const pixel = getPointerPixel(event);

  if (state.dragTarget === "view") {
    panView(view, pixel.x - lastPointerPixel.x, pixel.y - lastPointerPixel.y);
    requestRender();
  } else if (state.dragTarget !== "none") {
    moveArrowTip(state.dragTarget, pixel);
    requestRender();
  }

  lastPointerPixel = pixel;
  updateCursor(pixel);
}

function handlePointerUp(event) {
  state.dragTarget = "none";
  updateCursor(getPointerPixel(event));

  // Draw again, because lesson challenges are only checked after a drag.
  requestRender();
}

function handleWheel(event) {
  // Stop the browser from scrolling or zooming the whole page.
  event.preventDefault();

  // Browsers report a trackpad pinch as a wheel event with ctrlKey set.
  // Its steps are smaller than a scroll, so it needs a higher speed.
  let zoomSpeed = WHEEL_ZOOM_SPEED;
  if (event.ctrlKey) {
    zoomSpeed = PINCH_ZOOM_SPEED;
  }

  // The exponential makes equal scrolls in and out cancel each other.
  const zoomFactor = Math.exp(-event.deltaY * zoomSpeed);
  zoomView(view, zoomFactor, getPointerPixel(event));
  requestRender();
}

/**
 * Starts listening for drags and zooms on the canvas.
 */
export function connectPointer(newCanvas, newView) {
  canvas = newCanvas;
  view = newView;

  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerup", handlePointerUp);
  canvas.addEventListener("pointercancel", handlePointerUp);

  // Mark the listener as not passive so it is allowed to block page scrolling.
  canvas.addEventListener("wheel", handleWheel, { passive: false });
}
