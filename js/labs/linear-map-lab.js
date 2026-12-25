// A linear map is decided by where it sends the two basis arrows.

import { COLORS } from "../colors.js";
import { drawTransformedGrid } from "../drawing.js";
import { transformPoint } from "../math/matrix.js";
import { createMatrixLatex, createPointEqualityLatex, createPointLatex } from "../number-format.js";
import { addLineToPath, drawArrow, drawHandle, strokePath } from "../shapes.js";
import { addLabCanvas, glideMatrix } from "./lab-canvas.js";
import { addButton, addChallenge, addSandboxButton, createLabFrame, showFacts } from "./lab-frame.js";

const START_MATRIX = { a: 1, b: 0, c: 0, d: 1 };
const INPUT = { x: 2, y: 1 };

export function createLinearMapLab() {
  const frame = createLabFrame(
    "Two arrows decide everything",
    "Drag the two arrows. The whole grid follows, and so does the point that started at $(2, 1)$."
  );
  let matrix = START_MATRIX;

  function dragTo(newMatrix) {
    matrix = newMatrix;
    update();
  }

  const redraw = addLabCanvas(frame.graphs, {
    caption: "Fainter grid: before. Stronger grid: after",
    description: "The images of the two basis arrows, the moved grid, and the image of the point (2, 1).",
    visibleUnits: 8,
    getHandles: () => [
      { title: "Image of i-hat", point: { x: matrix.a, y: matrix.c }, move: (point) => dragTo({ ...matrix, a: point.x, c: point.y }) },
      { title: "Image of j-hat", point: { x: matrix.b, y: matrix.d }, move: (point) => dragTo({ ...matrix, b: point.x, d: point.y }) },
    ],
    getLabels: () => [
      { latex: "T(\\hat{\\imath})", className: "i-hat-value", point: { x: matrix.a, y: matrix.c } },
      { latex: "T(\\hat{\\jmath})", className: "j-hat-value", point: { x: matrix.b, y: matrix.d } },
      { latex: "T(2, 1)", className: "output-vector-value", point: transformPoint(matrix, INPUT) },
    ],
    draw: (context, view) => {
      const firstColumn = { x: matrix.a, y: matrix.c };
      const secondColumn = { x: matrix.b, y: matrix.d };
      const image = transformPoint(matrix, INPUT);
      drawTransformedGrid(context, view, matrix);

      // Two steps along the first arrow, and one along the second.
      context.setLineDash([7, 5]);
      context.beginPath();
      addLineToPath(context, view, { x: 2 * matrix.a, y: 2 * matrix.c }, image);
      strokePath(context, COLORS.jHat, 2);
      context.beginPath();
      addLineToPath(context, view, { x: 0, y: 0 }, { x: 2 * matrix.a, y: 2 * matrix.c });
      strokePath(context, COLORS.iHat, 2);
      context.setLineDash([]);

      drawArrow(context, view, image, COLORS.outputVector);
      drawHandle(context, view, firstColumn, COLORS.iHat);
      drawArrow(context, view, firstColumn, COLORS.iHat);
      drawHandle(context, view, secondColumn, COLORS.jHat);
      drawArrow(context, view, secondColumn, COLORS.jHat);
    },
  });

  const checkChallenge = addChallenge(frame, {
    prompt: "Turn the whole plane by a quarter turn, counterclockwise.",
    isComplete: () => matrix.a === 0 && matrix.b === -1 && matrix.c === 1 && matrix.d === 0,
    success: "$\\hat{\\imath}$ goes to $(0, 1)$ and $\\hat{\\jmath}$ goes to $(-1, 0)$. These two columns are the whole rotation matrix.",
  });

  function update() {
    redraw();
    showFacts(frame, [
      "The arrows land at $" + createPointLatex({ x: matrix.a, y: matrix.c }) + "$ and $" + createPointLatex({ x: matrix.b, y: matrix.d }) + "$. Written as columns, they are $A = " + createMatrixLatex(matrix) + "$.",
      "$(2, 1) = 2\\hat{\\imath} + \\hat{\\jmath}$ goes to $2T(\\hat{\\imath}) + T(\\hat{\\jmath}) " + createPointEqualityLatex(transformPoint(matrix, INPUT)) + "$.",
    ]);
    checkChallenge();
  }

  addButton(frame, "Start over", () => glideMatrix(matrix, START_MATRIX, (step) => { matrix = step; redraw(); }, update));
  addSandboxButton(frame, () => ({ matrix: matrix, testVector: INPUT, layers: ["grid", "testVector"] }));
  update();
  return frame.element;
}
