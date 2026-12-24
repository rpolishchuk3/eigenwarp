// Works out which grid lines to draw, so every zoom level draws about the
// same small number of lines.

import { addLineToPath } from "./shapes.js";
import { screenToMath } from "./view.js";

// Neighbouring grid lines are between 80 and 200 pixels apart.
const MIN_GRID_SPACING = 80;

// When a matrix squashes the grid, keep at least this many pixels between
// lines. Closer lines would blur into a solid area.
const MIN_SQUASHED_SPACING = 12;

// Below this many pixels, all lines of one direction count as a single line.
const COLLAPSED_SPACING = 0.001;

// Numbers from this size on are written like 2×10⁵.
const SCIENTIFIC_FROM = 100000;
const MAX_SCIENTIFIC_DIGITS = 4;

/**
 * Returns the distance in units between two grid lines.
 * It is always 1, 2 or 5 times a power of ten, like the marks on a ruler.
 */
export function calculateGridStep(view) {
  // The labs cannot zoom, so they always show whole units.
  if (view.fixedGridStep !== null) {
    return view.fixedGridStep;
  }

  const smallestStep = MIN_GRID_SPACING / view.pixelsPerUnit;
  const powerOfTen = Math.pow(10, Math.floor(Math.log10(smallestStep)));
  for (const factor of [1, 2, 5]) {
    if (factor * powerOfTen >= smallestStep) {
      return factor * powerOfTen;
    }
  }
  return 10 * powerOfTen;
}

/**
 * Returns all multiples of the step between two numbers.
 */
export function listMultiples(step, minimum, maximum) {
  const first = Math.ceil(minimum / step);
  const count = Math.floor(maximum / step) - first + 1;

  const multiples = [];
  for (let index = 0; index < count; index++) {
    multiples.push((first + index) * step);
  }
  return multiples;
}

/**
 * Returns the four corners of the canvas as math points.
 */
export function getVisibleCorners(view) {
  return [
    screenToMath(view, { x: 0, y: 0 }),
    screenToMath(view, { x: view.width, y: 0 }),
    screenToMath(view, { x: view.width, y: view.height }),
    screenToMath(view, { x: 0, y: view.height }),
  ];
}

/**
 * Adds a line that runs off both sides of the canvas to the current path.
 */
export function addEndlessLine(context, view, point, direction) {
  const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
  if (length === 0) {
    return;
  }

  // Going this far from the point always leaves the canvas.
  const [topLeft, , bottomRight] = getVisibleCorners(view);
  const reach =
    Math.abs(topLeft.x - point.x) +
    Math.abs(topLeft.y - point.y) +
    Math.abs(bottomRight.x - point.x) +
    Math.abs(bottomRight.y - point.y);
  const reachX = (direction.x / length) * reach;
  const reachY = (direction.y / length) * reach;
  addLineToPath(
    context,
    view,
    { x: point.x - reachX, y: point.y - reachY },
    { x: point.x + reachX, y: point.y + reachY }
  );
}

/**
 * Adds the visible lines of one grid direction to the current path.
 *
 * Line number s goes through s * offset and runs along direction. For the
 * vertical grid lines, offset is the first column of the matrix and direction
 * is the second column. Returns the distance between the lines in pixels.
 */
export function addParallelLines(context, view, offset, direction, gridStep) {
  const lengthSquared = direction.x * direction.x + direction.y * direction.y;
  const determinant = offset.x * direction.y - offset.y * direction.x;
  if (lengthSquared === 0) {
    return 0;
  }

  // The determinant is the area of a parallelogram. Dividing it by the base
  // gives the height, which is the distance between two lines.
  const pixelsPerStep = (Math.abs(determinant) / Math.sqrt(lengthSquared)) * view.pixelsPerUnit;
  if (pixelsPerStep * gridStep < COLLAPSED_SPACING) {
    return 0;
  }

  // Skip every second line until the rest are far enough apart.
  let step = gridStep;
  while (pixelsPerStep * step < MIN_SQUASHED_SPACING) {
    step = step * 2;
  }

  // Cramer's rule gives the line number at a corner of the canvas. The
  // visible lines are the ones between the smallest and the largest number.
  const lineNumbers = getVisibleCorners(view).map(
    (corner) => (corner.x * direction.y - corner.y * direction.x) / determinant
  );
  for (const lineNumber of listMultiples(step, Math.min(...lineNumbers), Math.max(...lineNumbers))) {
    // This is the point of the line that is closest to the origin.
    const distanceFactor = (lineNumber * determinant) / lengthSquared;
    const closestPoint = {
      x: distanceFactor * direction.y,
      y: -distanceFactor * direction.x,
    };
    addEndlessLine(context, view, closestPoint, direction);
  }
  return pixelsPerStep * step;
}

/**
 * Writes a whole number with raised digits, for powers of ten.
 */
function createSuperscript(number) {
  const RAISED_DIGITS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  let text = "";
  for (const digit of String(number)) {
    text = text + RAISED_DIGITS[Number(digit)];
  }
  return text;
}

/**
 * Returns the text for a number on an axis, such as "0.05" or "2×10⁵".
 */
export function formatAxisNumber(value, step) {
  // The small addition stops a step such as 0.1 from being rounded down.
  const stepExponent = Math.floor(Math.log10(step) + 0.000001);

  if (Math.abs(value) >= SCIENTIFIC_FROM) {
    const exponent = Math.floor(Math.log10(Math.abs(value)) + 0.000001);

    // Neighbouring numbers need this many digits to look different.
    const digits = Math.max(0, exponent - stepExponent);
    if (digits <= MAX_SCIENTIFIC_DIGITS) {
      const factor = Number((value / Math.pow(10, exponent)).toFixed(digits));
      return factor + "×10" + createSuperscript(exponent);
    }
  }

  // Number removes the zeros at the end, so 1.0 becomes 1.
  const decimals = Math.max(0, -stepExponent);
  return String(Number(value.toFixed(decimals)));
}
