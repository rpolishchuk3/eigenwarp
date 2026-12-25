// Dragging and zooming on the graph with a mouse, trackpad or finger.

import { calculateGridStep } from "../grid.js";
import { finishAnimations } from "../motion.js";
import { requestRender } from "../render-loop.js";
import { mathToScreen, panView, screenToMath, zoomView } from "../view.js";
import { getHandles } from "./handles.js";
import { LARGEST_NUMBER, state } from "./state.js";

// How close in pixels the pointer must be to an arrow tip to grab it.
const GRAB_DISTANCE = 24;

// Tips closer together than this count as being on the same spot, in pixels.
const TIE_DISTANCE = 2;

// Dragged tips move in tenths of a grid square, so the numbers stay tidy.
const SNAP_STEPS_PER_SQUARE = 10;

const WHEEL_ZOOM_SPEED = 0.002;
const PINCH_ZOOM_SPEED = 0.01;

// Some mice report lines instead of pixels. One line is about this high.
const PIXELS_PER_WHEEL_LINE = 16;

let canvas = null;
let view = null;
let lastPointerPixel = { x: 0, y: 0 };

// The position of every finger or mouse button that is down, by pointer id.
const pressedPointers = new Map();

// The size of a Safari trackpad pinch at the last event. It starts at 1.
let lastGestureScale = 1;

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
 * Returns the point halfway between two screen positions.
 */
function calculateMiddle(first, second) {
  return { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
}

/**
 * Returns the handle that a drag starting at this pixel should move, or null.
 */
function findHandle(pixel) {
  let closestHandle = null;
  let closestDistance = GRAB_DISTANCE;

  for (const handle of getHandles()) {
    const distance = calculateDistance(pixel, mathToScreen(view, handle.point));

    // The margin lets the first handle win when two tips are on one spot.
    if (distance < closestDistance - TIE_DISTANCE) {
      closestHandle = handle;
      closestDistance = distance;
    }
  }
  return closestHandle;
}

/**
 * Returns how far a tip moves at least, which depends on the zoom.
 */
export function getSnapStep() {
  return calculateGridStep(view) / SNAP_STEPS_PER_SQUARE;
}

/**
 * Rounds a coordinate to the nearest snap step inside the allowed numbers.
 */
function snapToStep(value) {
  const snapStep = getSnapStep();
  const limitedValue = Math.min(Math.max(value, -LARGEST_NUMBER), LARGEST_NUMBER);

  // The second rounding removes tiny errors such as 0.30000000000000004.
  return Number((Math.round(limitedValue / snapStep) * snapStep).toPrecision(10));
}

/**
 * Moves the tip of the dragged arrow to the pointer.
 */
function moveDraggedTip(pixel, isShiftHeld) {
  const handle = getHandles().find((candidate) => candidate.name === state.dragTarget);
  if (handle) {
    const point = screenToMath(view, pixel);
    handle.move({ x: snapToStep(point.x), y: snapToStep(point.y) }, isShiftHeld);
  }
}

/**
 * Marks the tip under the pointer and shows a hand cursor over it.
 */
function updateHover(pixel) {
  const handle = findHandle(pixel);
  let newTarget = "none";
  if (handle !== null) {
    newTarget = handle.name;
  }

  if (state.dragTarget !== "none") {
    canvas.style.cursor = "grabbing";
    newTarget = state.dragTarget;
  } else if (handle !== null) {
    canvas.style.cursor = "grab";
  } else {
    canvas.style.cursor = "default";
  }

  if (newTarget !== state.hoverTarget) {
    state.hoverTarget = newTarget;
    requestRender();
  }
}

/**
 * Removes the mark when the pointer leaves the graph.
 */
function handlePointerLeave() {
  if (state.dragTarget === "none" && state.hoverTarget !== "none") {
    state.hoverTarget = "none";
    requestRender();
  }
}

/**
 * Moves and zooms the view when one of two fingers has moved.
 */
function handlePinch(pointerId, pixel) {
  const [firstBefore, secondBefore] = pressedPointers.values();
  const middleBefore = calculateMiddle(firstBefore, secondBefore);
  const distanceBefore = calculateDistance(firstBefore, secondBefore);

  pressedPointers.set(pointerId, pixel);
  const [firstAfter, secondAfter] = pressedPointers.values();
  const middleAfter = calculateMiddle(firstAfter, secondAfter);
  const distanceAfter = calculateDistance(firstAfter, secondAfter);

  view.isAutomatic = false;
  panView(view, middleAfter.x - middleBefore.x, middleAfter.y - middleBefore.y);
  if (distanceBefore > 0 && distanceAfter > 0) {
    zoomView(view, distanceAfter / distanceBefore, middleAfter);
  }
}

function handlePointerDown(event) {
  finishAnimations();
  const pixel = getPointerPixel(event);
  pressedPointers.set(event.pointerId, pixel);

  // Keep receiving move events even if the pointer leaves the canvas.
  canvas.setPointerCapture(event.pointerId);

  if (pressedPointers.size === 1) {
    const handle = findHandle(pixel);
    state.dragTarget = "view";
    if (handle !== null) {
      state.dragTarget = handle.name;
    }
  } else {
    // A second finger turns the drag into a pinch.
    state.dragTarget = "view";
  }
  lastPointerPixel = pixel;
  updateHover(pixel);
}

function handlePointerMove(event) {
  const pixel = getPointerPixel(event);

  if (pressedPointers.size === 2 && pressedPointers.has(event.pointerId)) {
    handlePinch(event.pointerId, pixel);
    requestRender();
    return;
  }

  // Three or more fingers do nothing.
  if (pressedPointers.size > 2) {
    return;
  }

  if (state.dragTarget === "view") {
    view.isAutomatic = false;
    panView(view, pixel.x - lastPointerPixel.x, pixel.y - lastPointerPixel.y);
    requestRender();
  } else if (state.dragTarget !== "none") {
    moveDraggedTip(pixel, event.shiftKey);
    requestRender();
  }

  if (pressedPointers.has(event.pointerId)) {
    pressedPointers.set(event.pointerId, pixel);
  }
  lastPointerPixel = pixel;
  updateHover(pixel);
}

function handlePointerUp(event) {
  pressedPointers.delete(event.pointerId);

  if (pressedPointers.size > 0) {
    // One finger of a pinch is still down, so go on panning from there.
    lastPointerPixel = [...pressedPointers.values()][0];
    return;
  }

  state.dragTarget = "none";
  updateHover(getPointerPixel(event));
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

  let distance = event.deltaY;
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
    distance = distance * PIXELS_PER_WHEEL_LINE;
  }

  // The exponential makes equal scrolls in and out cancel each other.
  const zoomFactor = Math.exp(-distance * zoomSpeed);
  view.isAutomatic = false;
  zoomView(view, zoomFactor, getPointerPixel(event));
  requestRender();
}

function handleGestureStart(event) {
  event.preventDefault();
  lastGestureScale = 1;
}

/**
 * Handles a trackpad pinch in Safari, which has its own events for it.
 */
function handleGestureChange(event) {
  event.preventDefault();

  // On an iPhone or iPad the same pinch already arrives as two pointers.
  if (pressedPointers.size > 0) {
    return;
  }

  const bounds = canvas.getBoundingClientRect();
  const pixel = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  view.isAutomatic = false;
  zoomView(view, event.scale / lastGestureScale, pixel);
  lastGestureScale = event.scale;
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
  canvas.addEventListener("pointerleave", handlePointerLeave);

  // Mark the listener as not passive so it is allowed to block page scrolling.
  canvas.addEventListener("wheel", handleWheel, { passive: false });
  canvas.addEventListener("gesturestart", handleGestureStart, { passive: false });
  canvas.addEventListener("gesturechange", handleGestureChange, { passive: false });
}
