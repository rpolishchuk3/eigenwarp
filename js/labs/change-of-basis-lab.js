// The same vector and the same map, seen in two different bases.

import { COLORS } from "../colors.js";
import { drawTransformedGrid } from "../drawing.js";
import { createMatrixLatex, formatNumber } from "../number-format.js";
import { invertMatrix, isDiagonalMatrix, multiplyMatrices, transformPoint } from "../math/matrix.js";
import { addLineToPath, drawArrow, drawHandle, strokePath } from "../shapes.js";
import { scaleVector } from "../math/vector.js";
import { addLabCanvas, glideMatrix } from "./lab-canvas.js";
import { addButton, addChallenge, addSandboxButton, createLabFrame, showFacts } from "./lab-frame.js";

const MAP = { a: 2, b: 1, c: 1, d: 2 };
const START_BASIS = { a: 2, b: -0.5, c: 0.5, d: 1.5 };

export function createChangeOfBasisLab() {
  const frame = createLabFrame(
    "One vector, two addresses",
    "Drag the basis vectors $\\mathbf{b}_1$ and $\\mathbf{b}_2$, or the vector $\\mathbf{v}$. The vector stays the same while its coordinates change."
  );

  // The basis vectors are the columns of P.
  let basis = START_BASIS;
  let vector = { x: 3, y: 2 };

  const redraw = addLabCanvas(frame.graphs, {
    caption: "Fainter grid: standard basis. Stronger grid: basis $\\mathcal{B}$",
    description: "A vector over the standard grid and over the grid of a second basis.",
    visibleUnits: 8,
    getHandles: () => [
      { title: "Vector v", point: vector, move: (point) => { vector = point; update(); } },
      { title: "Basis vector b1", point: { x: basis.a, y: basis.c }, move: (point) => { basis = { ...basis, a: point.x, c: point.y }; update(); } },
      { title: "Basis vector b2", point: { x: basis.b, y: basis.d }, move: (point) => { basis = { ...basis, b: point.x, d: point.y }; update(); } },
    ],
    getLabels: () => [
      { latex: "\\mathbf{b}_1", className: "i-hat-value", point: { x: basis.a, y: basis.c } },
      { latex: "\\mathbf{b}_2", className: "j-hat-value", point: { x: basis.b, y: basis.d } },
      { latex: "\\mathbf{v}", className: "input-vector-value", point: vector },
    ],
    draw: (context, view) => {
      const firstBasisVector = { x: basis.a, y: basis.c };
      const secondBasisVector = { x: basis.b, y: basis.d };
      drawTransformedGrid(context, view, basis);

      const inverse = invertMatrix(basis);
      if (inverse !== null) {
        const coordinates = transformPoint(inverse, vector);
        const firstPart = scaleVector(firstBasisVector, coordinates.x);
        context.setLineDash([7, 5]);
        context.beginPath();
        addLineToPath(context, view, { x: 0, y: 0 }, firstPart);
        strokePath(context, COLORS.iHat, 2.5);
        context.beginPath();
        addLineToPath(context, view, firstPart, vector);
        strokePath(context, COLORS.jHat, 2.5);
        context.setLineDash([]);
      }
      drawHandle(context, view, firstBasisVector, COLORS.iHat);
      drawArrow(context, view, firstBasisVector, COLORS.iHat);
      drawHandle(context, view, secondBasisVector, COLORS.jHat);
      drawArrow(context, view, secondBasisVector, COLORS.jHat);
      drawHandle(context, view, vector, COLORS.inputVector);
      drawArrow(context, view, vector, COLORS.inputVector, true);
    },
  });

  function calculateNewMatrix() {
    const inverse = invertMatrix(basis);
    if (inverse === null) {
      return null;
    }
    return multiplyMatrices(inverse, multiplyMatrices(MAP, basis));
  }

  const checkChallenge = addChallenge(frame, {
    prompt: "Drag $\\mathbf{b}_1$ and $\\mathbf{b}_2$ until $P^{-1}AP$ is diagonal.",
    isComplete: () => {
      const newMatrix = calculateNewMatrix();
      return newMatrix !== null && isDiagonalMatrix(newMatrix);
    },
    success: "Your basis vectors are eigenvectors of $A$. In that basis the map only stretches along the axes.",
  });

  function glideTo(newBasis) {
    glideMatrix(basis, newBasis, (step) => { basis = step; redraw(); }, update);
  }

  function update() {
    redraw();
    const inverse = invertMatrix(basis);
    if (inverse === null) {
      showFacts(frame, ["$\\mathbf{b}_1$ and $\\mathbf{b}_2$ lie on one line, so they are not a basis."]);
      return;
    }
    const coordinates = transformPoint(inverse, vector);
    showFacts(frame, [
      "Standard coordinates: $\\mathbf{v} = (" + formatNumber(vector.x) + ", " + formatNumber(vector.y) + ")$",
      "Coordinates in $\\mathcal{B}$: $[\\mathbf{v}]_{\\mathcal{B}} = P^{-1}\\mathbf{v} = (" + formatNumber(coordinates.x) + ", " + formatNumber(coordinates.y) + ")$, with $P = " + createMatrixLatex(basis) + "$",
      "The map $A = " + createMatrixLatex(MAP) + "$ becomes $P^{-1}AP = " + createMatrixLatex(calculateNewMatrix()) + "$",
    ]);
    checkChallenge();
  }

  addButton(frame, "Standard basis", () => glideTo({ a: 1, b: 0, c: 0, d: 1 }));
  addButton(frame, "Start over", () => { vector = { x: 3, y: 2 }; glideTo(START_BASIS); });
  addSandboxButton(frame, () => ({ matrix: MAP, layers: ["grid", "eigenvectors", "testVector"], testVector: vector }));
  update();
  return frame.element;
}
