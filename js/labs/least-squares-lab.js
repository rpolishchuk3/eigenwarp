// The best line through a few points, found with the normal equations.

import { COLORS } from "../colors.js";
import { interpolateVectors } from "../math/vector.js";
import { createMatrixLatex, formatNumber } from "../math-text.js";
import { invertMatrix, transformPoint } from "../math/matrix.js";
import { animate, GLIDE_DURATION } from "../motion.js";
import { addLineToPath, drawHandle, strokePath } from "../shapes.js";
import { mathToScreen } from "../view.js";
import { addLabCanvas } from "./lab-canvas.js";
import { addButton, createLabFrame, showFacts } from "./lab-frame.js";

const START_POINTS = [
  { x: 1, y: 1.5 },
  { x: 2, y: 1.8 },
  { x: 3, y: 3.4 },
  { x: 4, y: 3.2 },
  { x: 5, y: 4.9 },
];
const POINT_RADIUS = 6;

/**
 * Finds the line y = intercept + slope * x with the smallest sum of squared
 * vertical errors. The rows of A are (1, x), and b holds the y values.
 */
function fitLine(points) {
  let sumX = 0;
  let sumY = 0;
  let sumXX = 0;
  let sumXY = 0;
  for (const point of points) {
    sumX = sumX + point.x;
    sumY = sumY + point.y;
    sumXX = sumXX + point.x * point.x;
    sumXY = sumXY + point.x * point.y;
  }

  const normalMatrix = { a: points.length, b: sumX, c: sumX, d: sumXX };
  const rightSide = { x: sumY, y: sumXY };
  const inverse = invertMatrix(normalMatrix);
  if (inverse === null) {
    return { normalMatrix, rightSide, line: null };
  }
  const solution = transformPoint(inverse, rightSide);
  return { normalMatrix, rightSide, line: { intercept: solution.x, slope: solution.y } };
}

export function createLeastSquaresLab() {
  const frame = createLabFrame(
    "The best line through the data",
    "Drag any point. No line hits all of them, so least squares picks the line with the smallest total squared error."
  );
  let points = START_POINTS;

  const redraw = addLabCanvas(frame.graphs, {
    caption: "Data, best line and errors",
    description: "Five data points, the least squares line, and the vertical error of each point.",
    visibleUnits: 6.5,
    center: { x: 3, y: 2.6 },
    getHandles: () =>
      points.map((point, index) => ({
        point: point,
        move: (newPoint) => {
          points = points.map((oldPoint, position) => {
            if (position === index) {
              return newPoint;
            }
            return oldPoint;
          });
          update();
        },
      })),
    draw: (context, view) => {
      const { line } = fitLine(points);
      if (line !== null) {
        const heightAt = (x) => line.intercept + line.slope * x;
        context.setLineDash([5, 4]);
        for (const point of points) {
          context.beginPath();
          addLineToPath(context, view, point, { x: point.x, y: heightAt(point.x) });
          strokePath(context, COLORS.iHat, 2.5);
        }
        context.setLineDash([]);
        context.beginPath();
        addLineToPath(context, view, { x: -50, y: heightAt(-50) }, { x: 50, y: heightAt(50) });
        strokePath(context, COLORS.outputVector, 3);
      }

      for (const point of points) {
        drawHandle(context, view, point, COLORS.jHat);
        const pixel = mathToScreen(view, point);
        context.beginPath();
        context.arc(pixel.x, pixel.y, POINT_RADIUS, 0, 2 * Math.PI);
        context.fillStyle = COLORS.jHat;
        context.fill();
      }
    },
  });

  /**
   * Moves the points to new places, so that the line can be seen following.
   */
  function glideTo(newPoints) {
    const oldPoints = points;
    const show = (share) => {
      points = oldPoints.map((point, index) => interpolateVectors(point, newPoints[index], share));
      redraw();
    };
    animate(GLIDE_DURATION, show, update);
  }

  function update() {
    redraw();
    const { normalMatrix, rightSide, line } = fitLine(points);
    const equation =
      "$A^T A\\,\\hat{\\mathbf{x}} = A^T\\mathbf{b}$ is $" + createMatrixLatex(normalMatrix) +
      "\\begin{bmatrix} c \\\\ m \\end{bmatrix} = \\begin{bmatrix} " + formatNumber(rightSide.x) + " \\\\ " + formatNumber(rightSide.y) + " \\end{bmatrix}$";
    if (line === null) {
      showFacts(frame, [equation, "All points have the same $x$. The columns of $A$ are dependent, so there is no single best line."]);
      return;
    }

    let squaredError = 0;
    for (const point of points) {
      const error = point.y - (line.intercept + line.slope * point.x);
      squaredError = squaredError + error * error;
    }
    showFacts(frame, [
      equation,
      "Best line: $y \\approx " + formatNumber(line.intercept) + " + (" + formatNumber(line.slope) + ")\\,x$",
      "Sum of squared errors: $\\|\\mathbf{b} - A\\hat{\\mathbf{x}}\\|^2 \\approx " + formatNumber(squaredError) + "$",
    ]);
  }

  addButton(frame, "Add an outlier", () => glideTo([...START_POINTS.slice(0, 4), { x: 5, y: 0.5 }]));
  addButton(frame, "Start over", () => glideTo(START_POINTS));
  update();
  return frame.element;
}
