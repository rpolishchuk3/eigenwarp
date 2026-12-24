// The four fundamental subspaces, with the input space on the left and the
// output space on the right.

import { COLORS } from "../colors.js";
import { formatNumber } from "../math-text.js";
import { calculateDeterminant, isClose, transformPoint, transposeMatrix } from "../math/matrix.js";
import { drawLongLine } from "../overlays.js";
import { addLineToPath, drawArrow, drawHandle, strokePath } from "../shapes.js";
import { calculateRank, findColumnSpaceDirection, findNullSpaceDirection } from "../math/subspaces.js";
import { addVectors, scaleVector } from "../math/vector.js";
import { addLabCanvas, glideMatrix } from "./lab-canvas.js";
import { addButton, addChallenge, addSandboxButton, createLabFrame, showFacts } from "./lab-frame.js";

const LONG_LINE_LENGTH = 100;

export function createSubspacesLab() {
  const frame = createLabFrame(
    "The four subspaces",
    "Drag $\\mathbf{x}$ on the left. On the right, drag a column until both columns lie on one line."
  );
  let matrix = { a: 2, b: 1, c: 1, d: 0.5 };
  let input = { x: 1, y: 1 };

  const redrawInput = addLabCanvas(frame.graphs, {
    caption: "Input space: where $\\mathbf{x}$ lives",
    description: "The input vector x, the null space and the row space.",
    visibleUnits: 9,
    getHandles: () => [{ point: input, move: (point) => { input = point; update(); } }],
    getLabels: () => {
      const labels = [{ latex: "\\mathbf{x}", className: "input-vector-value", point: input }];
      if (calculateRank(matrix) === 1) {
        const nullDirection = findNullSpaceDirection(matrix);
        const rowDirection = findColumnSpaceDirection(transposeMatrix(matrix));
        labels.push({ latex: "\\mathrm{Null}(A)", className: "null-space-value", point: placeOnLine(nullDirection, 3.4) });
        labels.push({ latex: "\\mathrm{Row}(A)", className: "column-space-value", point: placeOnLine(rowDirection, 3.4) });
      }
      return labels;
    },
    draw: (context, view) => {
      if (calculateRank(matrix) === 1) {
        const nullDirection = findNullSpaceDirection(matrix);
        drawLongLine(context, view, findColumnSpaceDirection(transposeMatrix(matrix)), COLORS.columnSpace, 2);
        context.setLineDash([10, 8]);
        drawLongLine(context, view, nullDirection, COLORS.nullSpace, 3);

        // Every point on this parallel line has the same image as x.
        const along = scaleVector(nullDirection, LONG_LINE_LENGTH);
        context.setLineDash([2, 6]);
        context.beginPath();
        addLineToPath(context, view, addVectors(input, scaleVector(along, -1)), addVectors(input, along));
        strokePath(context, COLORS.nullSpace, 2.5);
        context.setLineDash([]);
      }
      drawHandle(context, view, input, COLORS.inputVector);
      drawArrow(context, view, input, COLORS.inputVector, true);
    },
  });

  const redrawOutput = addLabCanvas(frame.graphs, {
    caption: "Output space: where $A\\mathbf{x}$ lands",
    description: "The two columns, the image Ax, the column space and the left null space.",
    visibleUnits: 9,
    getHandles: () => [
      { point: { x: matrix.a, y: matrix.c }, move: (point) => { matrix = { ...matrix, a: point.x, c: point.y }; update(); } },
      { point: { x: matrix.b, y: matrix.d }, move: (point) => { matrix = { ...matrix, b: point.x, d: point.y }; update(); } },
    ],
    getLabels: () => {
      const labels = [
        { latex: "\\mathbf{a}_1", className: "i-hat-value", point: { x: matrix.a, y: matrix.c } },
        { latex: "\\mathbf{a}_2", className: "j-hat-value", point: { x: matrix.b, y: matrix.d } },
        { latex: "A\\mathbf{x}", className: "output-vector-value", point: transformPoint(matrix, input) },
      ];
      if (calculateRank(matrix) === 1) {
        const columnDirection = findColumnSpaceDirection(matrix);
        const leftDirection = findNullSpaceDirection(transposeMatrix(matrix));
        labels.push({ latex: "\\mathrm{Col}(A)", className: "column-space-value", point: placeOnLine(columnDirection, -3.4) });
        labels.push({ latex: "\\mathrm{Null}(A^T)", className: "null-space-value", point: placeOnLine(leftDirection, 3.4) });
      }
      return labels;
    },
    draw: (context, view) => {
      if (calculateRank(matrix) === 1) {
        drawLongLine(context, view, findColumnSpaceDirection(matrix), COLORS.columnSpace, 4);
        context.setLineDash([10, 8]);
        drawLongLine(context, view, findNullSpaceDirection(transposeMatrix(matrix)), COLORS.nullSpace, 2);
        context.setLineDash([]);
      }
      const firstColumn = { x: matrix.a, y: matrix.c };
      const secondColumn = { x: matrix.b, y: matrix.d };
      drawHandle(context, view, firstColumn, COLORS.iHat);
      drawArrow(context, view, firstColumn, COLORS.iHat);
      drawHandle(context, view, secondColumn, COLORS.jHat);
      drawArrow(context, view, secondColumn, COLORS.jHat);
      drawArrow(context, view, transformPoint(matrix, input), COLORS.outputVector);
    },
  });

  /**
   * Returns the point at the given distance along a direction.
   */
  function placeOnLine(direction, distance) {
    const length = Math.sqrt(direction.x * direction.x + direction.y * direction.y);
    return scaleVector(direction, distance / length);
  }

  const checkChallenge = addChallenge(frame, {
    prompt: "Keep the columns dependent. Drag $\\mathbf{x}$ to a place other than $\\mathbf{0}$ where $A\\mathbf{x} = \\mathbf{0}$.",
    isComplete: () => {
      const image = transformPoint(matrix, input);
      const isInputZero = isClose(input.x, 0) && isClose(input.y, 0);
      return calculateRank(matrix) === 1 && !isInputZero && isClose(image.x, 0) && isClose(image.y, 0);
    },
    success: "You are on $\\mathrm{Null}(A)$. It is perpendicular to $\\mathrm{Row}(A)$, because each row has dot product 0 with $\\mathbf{x}$.",
  });

  function glideTo(newMatrix) {
    const show = (step) => {
      matrix = step;
      redrawInput();
      redrawOutput();
    };
    glideMatrix(matrix, newMatrix, show, update);
  }

  function update() {
    redrawInput();
    redrawOutput();
    const rank = calculateRank(matrix);
    const image = transformPoint(matrix, input);
    const facts = [
      "$\\mathrm{rank}(A) = " + rank + "$, $\\mathrm{nullity}(A) = " + (2 - rank) + "$, and they add up to 2.",
      "$A\\mathbf{x} = (" + formatNumber(image.x) + ", " + formatNumber(image.y) + ")$",
    ];
    if (rank === 2) {
      facts.push("The matrix is invertible, so all of these hold: $\\det(A) \\neq 0$, two pivots, $\\mathrm{Null}(A)$ is only $\\mathbf{0}$, the columns span the plane, and $A^{-1}$ exists.");
    } else {
      facts.push("The matrix is singular, so all of these hold: $\\det(A) = " + formatNumber(calculateDeterminant(matrix)) + "$, a pivot is missing, some $\\mathbf{x} \\neq \\mathbf{0}$ goes to $\\mathbf{0}$, and $A^{-1}$ does not exist.");
    }
    if (rank === 1) {
      facts.push("Every point on the dotted line through $\\mathbf{x}$ has the same image. That is $\\mathbf{x} + \\mathrm{Null}(A)$.");
    }
    showFacts(frame, facts);
    checkChallenge();
  }

  addButton(frame, "Break invertibility", () => glideTo({ a: 2, b: 1, c: 1, d: 0.5 }));
  addButton(frame, "Make it invertible", () => glideTo({ a: 2, b: -1, c: 1, d: 1.5 }));
  addSandboxButton(frame, () => ({ matrix: matrix, layers: ["grid", "testVector", "subspaces"], testVector: input }));
  update();
  return frame.element;
}
