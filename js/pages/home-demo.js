// The small graph at the top of the Chapters page.

import { COLORS } from "../colors.js";
import { drawTransformedGrid } from "../drawing.js";
import { addLabCanvas, glideMatrix } from "../labs/lab-canvas.js";
import { calculateDeterminant } from "../math/matrix.js";
import { renderTextWithMath } from "../math-text.js";
import { createMatrixLatex, formatNumber } from "../number-format.js";
import { finishAnimations } from "../motion.js";
import { drawUnitSquare } from "../overlays.js";
import { createSandboxAddress } from "../sandbox/link.js";
import { drawArrow, drawHandle } from "../shapes.js";
import { addButton, addElement, addLink } from "./elements.js";

const START_MATRIX = { a: 2, b: 0.5, c: 0.5, d: 1 };

// The matrices behind the buttons.
const EXAMPLES = [
  { name: "Rotate", matrix: { a: 0, b: -1, c: 1, d: 0 } },
  { name: "Shear", matrix: { a: 1, b: 1, c: 0, d: 1 } },
  { name: "Flip", matrix: { a: 1, b: 0, c: 0, d: -1 } },
  { name: "Flatten", matrix: { a: 2, b: 1, c: 1, d: 0.5 } },
  { name: "Reset", matrix: START_MATRIX },
];

/**
 * Says in one sentence what the determinant means for the picture.
 */
function describeArea(determinant) {
  if (determinant === 0) {
    return "Space is flat now, so no matrix can undo this.";
  }
  if (determinant < 0) {
    return "The minus sign means that space was flipped over.";
  }
  return "Every area is multiplied by this number.";
}

/**
 * Builds the demo inside an empty element.
 */
export function addHomeDemo(parent) {
  let matrix = START_MATRIX;

  const redraw = addLabCanvas(parent, {
    caption: "Drag the two arrows, or press a button",
    description: "The images of i-hat and j-hat, the moved grid and the area between them.",
    visibleUnits: 6,
    getHandles: () => [
      { title: "Arrow i-hat", point: { x: matrix.a, y: matrix.c }, move: (point) => showMatrix({ ...matrix, a: point.x, c: point.y }) },
      { title: "Arrow j-hat", point: { x: matrix.b, y: matrix.d }, move: (point) => showMatrix({ ...matrix, b: point.x, d: point.y }) },
    ],
    getLabels: () => [
      { latex: "\\hat{\\imath}", className: "i-hat-value", point: { x: matrix.a, y: matrix.c } },
      { latex: "\\hat{\\jmath}", className: "j-hat-value", point: { x: matrix.b, y: matrix.d } },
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

  const buttons = addElement(parent, "div", "card-actions");
  const result = addElement(parent, "p", "home-demo-result");
  const sandboxLink = addLink(parent, "button primary-button", "Open this in the sandbox", "#/sandbox");

  /**
   * Shows a matrix on the graph, in the formula and in the sandbox link.
   */
  function showMatrix(newMatrix) {
    matrix = newMatrix;
    redraw();

    // Round first, so that tiny errors do not hide a determinant of 0.
    const determinant = Number(calculateDeterminant(matrix).toFixed(2));
    const formula = "$A = " + createMatrixLatex(matrix) + "$, $\\det(A) = " + formatNumber(determinant) + "$. ";
    renderTextWithMath(result, formula + describeArea(determinant));
    sandboxLink.href = createSandboxAddress({ mode: "map", matrix: matrix, layers: ["grid", "area"] });
  }

  for (const example of EXAMPLES) {
    addButton(buttons, example.name, () => {
      // Finish the last motion first, so quick clicks never mix two of them.
      finishAnimations();
      glideMatrix(matrix, example.matrix, showMatrix, () => {});
    });
  }
  showMatrix(START_MATRIX);
}
