// The determinant as a signed area, and what row operations do to it.

import { COLORS } from "../colors.js";
import { drawTransformedGrid } from "../drawing.js";
import { renderTextWithMath } from "../math-text.js";
import { createMatrixLatex, formatNumber } from "../number-format.js";
import { calculateDeterminant, isSingular } from "../math/matrix.js";
import { drawUnitSquare } from "../overlays.js";
import { drawArrow, drawHandle } from "../shapes.js";
import { addLabCanvas, glideMatrix } from "./lab-canvas.js";
import { addButton, addChallenge, addSandboxButton, createLabFrame, showFacts } from "./lab-frame.js";

const START_MATRIX = { a: 2, b: 0.5, c: 0.5, d: 1.5 };

// Older steps are dropped, so the list stays short.
const MAX_LISTED_STEPS = 6;

export function createDeterminantLab() {
  const frame = createLabFrame(
    "Signed area and row operations",
    "Drag the two columns, or press a button. A dashed border means that the matrix flips space over."
  );
  let matrix = START_MATRIX;
  let steps = [];

  /**
   * Moves the picture to a new matrix, and updates the texts at the end.
   */
  function glideTo(newMatrix) {
    glideMatrix(matrix, newMatrix, (step) => { matrix = step; redraw(); }, update);
  }

  function dragTo(newMatrix) {
    matrix = newMatrix;
    steps = [];
    update();
  }

  /**
   * Does a row operation and writes down its effect on the determinant.
   */
  function applyOperation(operation, effect, newMatrix) {
    const determinant = formatNumber(calculateDeterminant(newMatrix));
    steps.push("$" + operation + "$ gives $" + createMatrixLatex(newMatrix) + "$ with $\\det = " + determinant + "$. " + effect);
    steps = steps.slice(-MAX_LISTED_STEPS);
    glideTo(newMatrix);
  }

  const redraw = addLabCanvas(frame.graphs, {
    caption: "The columns $\\mathbf{a}_1$ and $\\mathbf{a}_2$ span a parallelogram",
    description: "Two columns and the parallelogram between them, with its area.",
    visibleUnits: 8,
    getHandles: () => [
      { title: "Column 1", point: { x: matrix.a, y: matrix.c }, move: (point) => dragTo({ ...matrix, a: point.x, c: point.y }) },
      { title: "Column 2", point: { x: matrix.b, y: matrix.d }, move: (point) => dragTo({ ...matrix, b: point.x, d: point.y }) },
    ],
    getLabels: () => [
      { latex: "\\mathbf{a}_1", className: "i-hat-value", point: { x: matrix.a, y: matrix.c } },
      { latex: "\\mathbf{a}_2", className: "j-hat-value", point: { x: matrix.b, y: matrix.d } },
    ],
    draw: (context, view) => {
      const firstColumn = { x: matrix.a, y: matrix.c };
      const secondColumn = { x: matrix.b, y: matrix.d };
      drawTransformedGrid(context, view, matrix);
      drawUnitSquare(context, view, matrix);
      drawHandle(context, view, firstColumn, COLORS.iHat);
      drawArrow(context, view, firstColumn, COLORS.iHat);
      drawHandle(context, view, secondColumn, COLORS.jHat);
      drawArrow(context, view, secondColumn, COLORS.jHat);
    },
  });

  const stepList = document.createElement("ol");
  stepList.className = "reduction-steps";
  frame.element.append(stepList);

  function showSteps() {
    stepList.replaceChildren();
    for (const step of steps) {
      const item = document.createElement("li");
      renderTextWithMath(item, step);
      stepList.append(item);
    }
    stepList.hidden = steps.length === 0;
  }

  const checkChallenge = addChallenge(frame, {
    prompt: "Make the determinant 0 without making either column zero.",
    isComplete: () => {
      const isFirstZero = matrix.a === 0 && matrix.c === 0;
      const isSecondZero = matrix.b === 0 && matrix.d === 0;
      return isSingular(matrix) && !isFirstZero && !isSecondZero;
    },
    success: "The columns are dependent, so the parallelogram is flat and has no area.",
  });

  function update() {
    redraw();
    const facts = [
      "$\\det(A) = (" + formatNumber(matrix.a) + ")(" + formatNumber(matrix.d) + ") - (" + formatNumber(matrix.b) + ")(" +
        formatNumber(matrix.c) + ") = " + formatNumber(calculateDeterminant(matrix)) + "$",
    ];
    if (calculateDeterminant(matrix) < 0) {
      facts.push("The determinant is negative, so space is flipped over.");
    }
    showFacts(frame, facts);
    showSteps();
    checkChallenge();
  }

  addButton(frame, "Swap the rows", () =>
    applyOperation("R_1 \\leftrightarrow R_2", "A swap changes the sign.", { a: matrix.c, b: matrix.d, c: matrix.a, d: matrix.b })
  );
  addButton(frame, "Double row 1", () =>
    applyOperation("R_1 \\to 2R_1", "Doubling a row doubles it.", { ...matrix, a: 2 * matrix.a, b: 2 * matrix.b })
  );
  addButton(frame, "Add row 1 to row 2", () =>
    applyOperation("R_2 \\to R_2 + R_1", "Adding a row to another changes nothing. The picture only slides.", {
      ...matrix,
      c: matrix.c + matrix.a,
      d: matrix.d + matrix.b,
    })
  );
  addButton(frame, "Start over", () => {
    steps = [];
    glideTo(START_MATRIX);
  });
  addSandboxButton(frame, () => ({ matrix: matrix, layers: ["grid", "area"] }));
  update();
  return frame.element;
}
