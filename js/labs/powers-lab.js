// What happens when the same matrix acts again and again.

import { COLORS } from "../colors.js";
import { calculateEigen } from "../math/eigen.js";
import { createMatrixLatex, formatNumber } from "../number-format.js";
import { createIdentityMatrix, multiplyMatrices, transformPoint } from "../math/matrix.js";
import { drawEigenvectorLines } from "../overlays.js";
import { addLineToPath, drawArrow, drawHandle, strokePath } from "../shapes.js";
import { mathToScreen } from "../view.js";
import { addLabCanvas, glideMatrix } from "./lab-canvas.js";
import { addChoice, addSandboxButton, addSlider, createLabFrame, showFacts } from "./lab-frame.js";

const MAX_POWER = 12;

const CHOICES = [
  { name: "One direction wins (λ = 1.2 and 0.6)", value: { a: 0.9, b: 0.3, c: 0.3, d: 0.9 } },
  { name: "Steady state (λ = 1 and 0.5)", value: { a: 0.8, b: 0.3, c: 0.2, d: 0.7 } },
  { name: "Spiral inward (complex λ)", value: { a: 0.8, b: -0.4, c: 0.4, d: 0.8 } },
  { name: "Defective shear (λ = 1 twice)", value: { a: 1, b: 0.4, c: 0, d: 1 } },
];

export function createPowersLab() {
  const frame = createLabFrame(
    "Powers of a matrix",
    "Drag $\\mathbf{x}$, choose a matrix, and raise $k$. The dots show $\\mathbf{x}, A\\mathbf{x}, A^2\\mathbf{x}$ and so on."
  );
  let matrix = CHOICES[0].value;
  let start = { x: -1, y: 3 };
  let power = 3;

  /**
   * Returns x, Ax, A^2 x and so on, up to the chosen power.
   */
  function calculatePath() {
    const path = [start];
    for (let step = 0; step < power; step++) {
      path.push(transformPoint(matrix, path[path.length - 1]));
    }
    return path;
  }

  const redraw = addLabCanvas(frame.graphs, {
    caption: "The path of $\\mathbf{x}$ and the eigenvector lines",
    description: "The points x, Ax, A squared x and so on, with the eigenvector lines of A.",
    visibleUnits: 8.5,
    getHandles: () => [{ title: "Vector x", point: start, move: (point) => { start = point; update(); } }],
    getLabels: () => {
      const labels = [{ latex: "\\mathbf{x}", className: "input-vector-value", point: start }];
      if (power > 0) {
        const path = calculatePath();
        labels.push({ latex: "A^{" + power + "}\\mathbf{x}", className: "output-vector-value", point: path[power] });
      }
      return labels;
    },
    draw: (context, view) => {
      drawEigenvectorLines(context, view, matrix);
      const path = calculatePath();
      for (let index = 1; index < path.length; index++) {
        context.beginPath();
        addLineToPath(context, view, path[index - 1], path[index]);
        strokePath(context, COLORS.transformedGrid, 2);
      }
      drawHandle(context, view, start, COLORS.inputVector);
      drawArrow(context, view, start, COLORS.inputVector, true);
      drawArrow(context, view, path[power], COLORS.outputVector);
      for (const point of path) {
        const pixel = mathToScreen(view, point);
        context.beginPath();
        context.arc(pixel.x, pixel.y, 5, 0, 2 * Math.PI);
        context.fillStyle = COLORS.outputVector;
        context.fill();
      }
    },
  });

  function describeLongRun() {
    const eigen = calculateEigen(matrix);
    if (eigen.type === "complex") {
      const size = Math.sqrt(eigen.determinant);
      return "$|\\lambda| \\approx " + formatNumber(size) + " < 1$, so every step turns the vector and shortens it.";
    }
    if (eigen.type === "defective") {
      return "There is only one eigenvector line, so $A^k = PD^kP^{-1}$ is not available. The path still grows, but only by the same amount each step.";
    }
    return (
      "$\\lambda_1 = " + formatNumber(eigen.values[0]) + "$ and $\\lambda_2 = " + formatNumber(eigen.values[1]) +
      "$. The part along $\\lambda_2$ fades, so the path bends toward the $\\lambda_1$ line."
    );
  }

  function glideTo(newMatrix) {
    glideMatrix(matrix, newMatrix, (step) => { matrix = step; redraw(); }, update);
  }

  function update() {
    redraw();
    let product = createIdentityMatrix();
    for (let step = 0; step < power; step++) {
      product = multiplyMatrices(matrix, product);
    }
    showFacts(frame, ["$A = " + createMatrixLatex(matrix) + "$ and $A^{" + power + "} \\approx " + createMatrixLatex(product) + "$", describeLongRun()]);
  }

  addChoice(frame, "$A$", CHOICES, glideTo);
  addSlider(frame, { label: "$k$", min: 0, max: MAX_POWER, step: 1, value: 3, onInput: (value) => { power = value; update(); } });
  addSandboxButton(frame, () => ({ matrix: matrix, layers: ["grid", "eigenvectors", "testVector"], testVector: start }));
  update();
  return frame.element;
}
