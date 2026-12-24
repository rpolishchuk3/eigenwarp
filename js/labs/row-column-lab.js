// Two views of Ax = b. The rows are lines that should cross. The columns are
// arrows that should add up to b.

import { COLORS } from "../colors.js";
import { createLinearExpression, formatNumber } from "../math-text.js";
import { isClose, transformPoint } from "../math/matrix.js";
import { addLineToPath, drawArrow, drawHandle, strokePath } from "../shapes.js";
import { calculateRank } from "../math/subspaces.js";
import { addVectors, calculateCrossProduct, scaleVector } from "../math/vector.js";
import { addLabCanvas, glideMatrix } from "./lab-canvas.js";
import { addButton, addChallenge, addSandboxButton, createLabFrame, showFacts } from "./lab-frame.js";

const ORIGIN = { x: 0, y: 0 };
const LONG_LINE_LENGTH = 100;

/**
 * Draws the line of all points with a * x + b * y = right.
 */
function drawEquationLine(context, view, a, b, right, color) {
  const squaredLength = a * a + b * b;
  if (isClose(squaredLength, 0)) {
    return;
  }

  // The vector (a, b) is perpendicular to the line, and (-b, a) runs along it.
  const closestPoint = { x: (a * right) / squaredLength, y: (b * right) / squaredLength };
  const along = scaleVector({ x: -b, y: a }, LONG_LINE_LENGTH / Math.sqrt(squaredLength));
  context.beginPath();
  addLineToPath(context, view, addVectors(closestPoint, scaleVector(along, -1)), addVectors(closestPoint, along));
  strokePath(context, color, 2.5);
}

function drawDashedLine(context, view, start, end, color) {
  context.setLineDash([7, 5]);
  context.beginPath();
  addLineToPath(context, view, start, end);
  strokePath(context, color, 2.5);
  context.setLineDash([]);
}

export function createRowColumnLab() {
  const frame = createLabFrame(
    "Rows and columns of the same system",
    "On the left, drag $\\mathbf{x}$. On the right, watch $x_1\\mathbf{a}_1 + x_2\\mathbf{a}_2$, and drag the columns or $\\mathbf{b}$."
  );
  let matrix = { a: 2, b: -1, c: 1, d: 1 };
  let target = { x: 1, y: 5 };
  let guess = { x: 1, y: 1 };

  const redrawRows = addLabCanvas(frame.graphs, {
    caption: "Row picture",
    description: "Two lines, one for each equation. A solution is a point on both lines.",
    visibleUnits: 13,
    getHandles: () => [{ point: guess, move: (point) => { guess = point; update(); } }],
    getLabels: () => [{ latex: "\\mathbf{x}", className: "input-vector-value", point: guess }],
    draw: (context, view) => {
      drawEquationLine(context, view, matrix.a, matrix.b, target.x, COLORS.mutedText);
      context.setLineDash([12, 6]);
      drawEquationLine(context, view, matrix.c, matrix.d, target.y, COLORS.mutedText);
      context.setLineDash([]);
      drawHandle(context, view, guess, COLORS.inputVector);
      drawArrow(context, view, guess, COLORS.inputVector, true);
    },
  });

  const redrawColumns = addLabCanvas(frame.graphs, {
    caption: "Column picture",
    description: "The two columns as arrows, their combination, and the target b.",
    visibleUnits: 13,
    getHandles: () => [
      { point: target, move: (point) => { target = point; update(); } },
      { point: { x: matrix.a, y: matrix.c }, move: (point) => { matrix = { ...matrix, a: point.x, c: point.y }; update(); } },
      { point: { x: matrix.b, y: matrix.d }, move: (point) => { matrix = { ...matrix, b: point.x, d: point.y }; update(); } },
    ],
    getLabels: () => [
      { latex: "\\mathbf{a}_1", className: "i-hat-value", point: { x: matrix.a, y: matrix.c } },
      { latex: "\\mathbf{a}_2", className: "j-hat-value", point: { x: matrix.b, y: matrix.d } },
      { latex: "\\mathbf{b}", className: "target-value", point: target },
      { latex: "A\\mathbf{x}", className: "output-vector-value", point: transformPoint(matrix, guess) },
    ],
    draw: (context, view) => {
      const firstColumn = { x: matrix.a, y: matrix.c };
      const secondColumn = { x: matrix.b, y: matrix.d };
      const image = transformPoint(matrix, guess);
      const firstPart = scaleVector(firstColumn, guess.x);
      drawDashedLine(context, view, ORIGIN, firstPart, COLORS.iHat);
      drawDashedLine(context, view, firstPart, image, COLORS.jHat);
      drawHandle(context, view, firstColumn, COLORS.iHat);
      drawArrow(context, view, firstColumn, COLORS.iHat);
      drawHandle(context, view, secondColumn, COLORS.jHat);
      drawArrow(context, view, secondColumn, COLORS.jHat);
      drawHandle(context, view, target, COLORS.target);
      drawArrow(context, view, image, COLORS.outputVector);
    },
  });

  /**
   * Says how many solutions the system has, and why.
   */
  function describeSolutions() {
    const rank = calculateRank(matrix);
    if (rank === 2) {
      return "The columns point in different directions, so there is exactly one solution.";
    }
    const isTargetZero = isClose(target.x, 0) && isClose(target.y, 0);
    if (rank === 0) {
      if (isTargetZero) {
        return "Every $\\mathbf{x}$ is a solution.";
      }
      return "$A$ sends everything to $\\mathbf{0}$, so there is no solution.";
    }
    const isReachable =
      isClose(calculateCrossProduct({ x: matrix.a, y: matrix.c }, target), 0) &&
      isClose(calculateCrossProduct({ x: matrix.b, y: matrix.d }, target), 0);
    if (isReachable) {
      return "Both columns lie on one line and $\\mathbf{b}$ is on it, so there are infinitely many solutions.";
    }
    return "Both columns lie on one line and $\\mathbf{b}$ is not on it, so there is no solution.";
  }

  const checkChallenge = addChallenge(frame, {
    prompt: "Drag $\\mathbf{x}$ to the point where the two lines cross. What happens to $A\\mathbf{x}$ on the right?",
    isComplete: () => {
      const image = transformPoint(matrix, guess);
      return calculateRank(matrix) === 2 && isClose(image.x, target.x) && isClose(image.y, target.y);
    },
    success: "$A\\mathbf{x}$ lands exactly on $\\mathbf{b}$. The crossing point and the right mix of columns are the same answer.",
  });

  function load(newMatrix, newTarget) {
    target = newTarget;
    guess = { x: 1, y: 1 };
    const show = (step) => {
      matrix = step;
      redrawRows();
      redrawColumns();
    };
    glideMatrix(matrix, newMatrix, show, update);
  }

  function update() {
    redrawRows();
    redrawColumns();
    const firstRow = createLinearExpression([matrix.a, matrix.b], ["x_1", "x_2"]);
    const secondRow = createLinearExpression([matrix.c, matrix.d], ["x_1", "x_2"]);
    showFacts(frame, [
      "Row 1 (solid line): $" + firstRow + " = " + formatNumber(target.x) + "$",
      "Row 2 (dashed line): $" + secondRow + " = " + formatNumber(target.y) + "$",
      describeSolutions(),
    ]);
    checkChallenge();
  }

  addButton(frame, "One solution", () => load({ a: 2, b: -1, c: 1, d: 1 }, { x: 1, y: 5 }));
  addButton(frame, "No solution", () => load({ a: 2, b: 4, c: 1, d: 2 }, { x: 1, y: 3 }));
  addButton(frame, "Infinitely many", () => load({ a: 2, b: 4, c: 1, d: 2 }, { x: 4, y: 2 }));
  addSandboxButton(frame, () => ({ matrix: matrix, layers: ["grid", "testVector"], testVector: guess }));
  update();
  return frame.element;
}
