// The view is the part of the plane visible on the canvas.
// It converts between math coordinates and screen pixels.

const DEFAULT_PIXELS_PER_UNIT = 80;
const MIN_PIXELS_PER_UNIT = 25;
const MAX_PIXELS_PER_UNIT = 400;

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
  };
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
  view.centerX = view.centerX - pixelsRight / view.pixelsPerUnit;
  view.centerY = view.centerY + pixelsDown / view.pixelsPerUnit;
}

/**
 * Zooms by the given factor and keeps the point under the pixel in place.
 */
export function zoomView(view, zoomFactor, pixel) {
  const pointBeforeZoom = screenToMath(view, pixel);

  let newPixelsPerUnit = view.pixelsPerUnit * zoomFactor;
  if (newPixelsPerUnit < MIN_PIXELS_PER_UNIT) {
    newPixelsPerUnit = MIN_PIXELS_PER_UNIT;
  }
  if (newPixelsPerUnit > MAX_PIXELS_PER_UNIT) {
    newPixelsPerUnit = MAX_PIXELS_PER_UNIT;
  }
  view.pixelsPerUnit = newPixelsPerUnit;

  // Shift the centre by however far the zoom moved that point.
  const pointAfterZoom = screenToMath(view, pixel);
  view.centerX = view.centerX + pointBeforeZoom.x - pointAfterZoom.x;
  view.centerY = view.centerY + pointBeforeZoom.y - pointAfterZoom.y;
}
