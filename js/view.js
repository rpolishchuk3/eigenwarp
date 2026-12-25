// The view is the part of the plane visible on the canvas.
// It converts between math coordinates and screen pixels.

export const DEFAULT_PIXELS_PER_UNIT = 80;

// Beyond these limits the numbers in JavaScript are not exact enough to draw.
const MIN_PIXELS_PER_UNIT = 0.000001;
const MAX_PIXELS_PER_UNIT = 1000000;
const MAX_CENTER_DISTANCE = 10000000000;

/**
 * Returns a view centred on the origin at the default zoom.
 * The width and height are the canvas size in CSS pixels.
 */
export function createView(width, height) {
  return {
    centerX: 0,
    centerY: 0,
    pixelsPerUnit: DEFAULT_PIXELS_PER_UNIT,
    width: width,
    height: height,

    // False once the user has moved or zoomed the graph by hand.
    isAutomatic: true,

    // The labs set this to draw the same grid at every size.
    fixedGridStep: null,

    // The space that buttons cover at the right and at the bottom.
    coveredWidth: 0,
    coveredHeight: 0,
  };
}

/**
 * Moves the view back to the origin and the default zoom.
 */
export function resetView(view) {
  view.centerX = 0;
  view.centerY = 0;
  view.pixelsPerUnit = DEFAULT_PIXELS_PER_UNIT;
  view.isAutomatic = true;
}

/**
 * Returns the number, or the closest limit when it is outside the limits.
 */
function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

/**
 * Moves the centre of the view, but never too far to draw exactly.
 */
function setCenter(view, x, y) {
  view.centerX = clamp(x, -MAX_CENTER_DISTANCE, MAX_CENTER_DISTANCE);
  view.centerY = clamp(y, -MAX_CENTER_DISTANCE, MAX_CENTER_DISTANCE);
}

/**
 * Converts a math point to a pixel position on the canvas.
 */
export function mathToScreen(view, point) {
  return {
    x: view.width / 2 + (point.x - view.centerX) * view.pixelsPerUnit,
    // Subtract because y grows upward in math but downward on a screen.
    y: view.height / 2 - (point.y - view.centerY) * view.pixelsPerUnit,
  };
}

/**
 * Converts a pixel position on the canvas to a math point.
 */
export function screenToMath(view, pixel) {
  return {
    x: view.centerX + (pixel.x - view.width / 2) / view.pixelsPerUnit,
    y: view.centerY - (pixel.y - view.height / 2) / view.pixelsPerUnit,
  };
}

/**
 * Moves the view so the graph follows a drag of the given pixel distance.
 */
export function panView(view, pixelsRight, pixelsDown) {
  setCenter(
    view,
    view.centerX - pixelsRight / view.pixelsPerUnit,
    view.centerY + pixelsDown / view.pixelsPerUnit
  );
}

/**
 * Zooms by the given factor and keeps the point under the pixel in place.
 */
export function zoomView(view, zoomFactor, pixel) {
  const pointBeforeZoom = screenToMath(view, pixel);
  view.pixelsPerUnit = clamp(view.pixelsPerUnit * zoomFactor, MIN_PIXELS_PER_UNIT, MAX_PIXELS_PER_UNIT);

  // Shift the centre by however far the zoom moved that point.
  const pointAfterZoom = screenToMath(view, pixel);
  setCenter(
    view,
    view.centerX + pointBeforeZoom.x - pointAfterZoom.x,
    view.centerY + pointBeforeZoom.y - pointAfterZoom.y
  );
}
