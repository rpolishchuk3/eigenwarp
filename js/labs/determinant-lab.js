// The determinant as an area, and what column operations do to it.

import { COLORS } from "../colors.js";
import { drawTransformedGrid } from "../drawing.js";
import { formatNumber } from "../math-text.js";
import { calculateDeterminant, isClose } from "../matrix.js";
import { drawUnitSquare } from "../overlays.js";
import { drawArrow, drawHandle } from "../shapes.js";
import { addLabCanvas } from "./lab-canvas.js";
import { addButton, addChallenge, addSandboxButton, createLabFrame, showFacts } from "./lab-frame.js";

const START_MATRIX = { a: 2, b: 0.5, c: 0.5, d: 1.5 };

export function createDeterminantLab() {
  const frame = createLabFrame(
    "Area under column operations",
    "Drag the two columns, or press a button to see how each operation changes the area."
  );
  let matrix = START_MATRIX;
  let lastOperation = "";

  function setMatrix(newMatrix, operation) {
    matrix = newMatrix;
    lastOperation = operation;
    update();
  }

  const redraw = addLabCanvas(frame.graphs, {
    caption: "The columns $\\mathbf{a}_1$ and $\\mathbf{a}_2$ span a parallelogram",
    description: "Two columns and the parallelogram between them, with its area.",
    visibleUnits: 8,
    getHandles: () => [
      { point: { x: matrix.a, y: matrix.c }, move: (point) => setMatrix({ ...matrix, a: point.x, c: point.y }, "") },
      { point: { x: matrix.b, y: matrix.d }, move: (point) => setMatrix({ ...matrix, b: point.x, d: point.y }, "") },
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

  const checkChallenge = addChallenge(frame, {
    prompt: "Make the determinant 0 without making either column zero.",
    isComplete: () => {
      const isFirstZero = isClose(matrix.a, 0) && isClose(matrix.c, 0);
      const isSecondZero = isClose(matrix.b, 0) && isClose(matrix.d, 0);
      return isClose(calculateDeterminant(matrix), 0) && !isFirstZero && !isSecondZero;
    },
    success: "The columns are dependent, so the parallelogram is flat and has no area.",
  });

  function update() {
    redraw();
    const facts = [
      "$\\det(A) = (" + formatNumber(matrix.a) + ")(" + formatNumber(matrix.d) + ") - (" + formatNumber(matrix.b) + ")(" +
        formatNumber(matrix.c) + ") = " + formatNumber(calculateDeterminant(matrix)) + "$",
    ];
    if (lastOperation !== "") {
      facts.push(lastOperation);
    }
    showFacts(frame, facts);
    checkChallenge();
  }

  addButton(frame, "Swap the columns", () =>
    setMatrix({ a: matrix.b, b: matrix.a, c: matrix.d, d: matrix.c }, "Swapping two columns changes the sign.")
  );
  addButton(frame, "Double column 1", () =>
    setMatrix({ ...matrix, a: 2 * matrix.a, c: 2 * matrix.c }, "Doubling one column doubles the determinant.")
  );
  addButton(frame, "Add column 1 to column 2", () =>
    setMatrix(
      { ...matrix, b: matrix.b + matrix.a, d: matrix.d + matrix.c },
      "Adding one column to another only slides the shape, so the determinant stays the same."
    )
  );
  addButton(frame, "Start over", () => setMatrix(START_MATRIX, ""));
  addSandboxButton(frame, () => ({ matrix: matrix, layers: ["grid", "area"] }));
  update();
  return frame.element;
}
