// Turning a vector until the matrix no longer turns it.

import { COLORS } from "../colors.js";
import { calculateEigen } from "../math/eigen.js";
import { createMatrixLatex, formatNumber } from "../number-format.js";
import { transformPoint } from "../math/matrix.js";
import { drawEigenvectorLines } from "../overlays.js";
import { drawArrow, drawHandle } from "../shapes.js";
import { calculateCrossProduct, calculateDotProduct, calculateLength } from "../math/vector.js";
import { addLabCanvas, glideMatrix } from "./lab-canvas.js";
import { addButton, addChallenge, addChoice, addSandboxButton, createLabFrame, showFacts } from "./lab-frame.js";

const CHOICES = [
  { name: "Two eigenvector lines", value: { a: 2, b: 1, c: 1, d: 2 } },
  { name: "Defective, only one line", value: { a: 2, b: 1, c: 0, d: 2 } },
  { name: "Rotation, no real line", value: { a: 0, b: -1, c: 1, d: 0 } },
  { name: "Eigenvalue 0", value: { a: 1, b: 1, c: 1, d: 1 } },
];

const START_VECTOR = { x: 1.5, y: 0.5 };

// Two directions count as the same below this angle, in degrees.
const SAME_LINE_ANGLE = 0.5;

/**
 * Returns the angle between two vectors in degrees, or 0 when one is zero.
 */
function calculateAngle(first, second) {
  if (calculateLength(first) === 0 || calculateLength(second) === 0) {
    return 0;
  }
  const angle = Math.atan2(calculateCrossProduct(first, second), calculateDotProduct(first, second));
  return Math.abs((angle * 180) / Math.PI);
}

/**
 * Builds the lab. The first choice is the matrix at the start.
 */
function createLab(title, instructions, choices, challenge) {
  const frame = createLabFrame(title, instructions);
  let matrix = choices[0].value;
  let vector = START_VECTOR;
  let areLinesVisible = false;

  /**
   * Returns the factor when A keeps the vector on its line, and null if not.
   */
  function findEigenvalue() {
    const image = transformPoint(matrix, vector);
    const angle = calculateAngle(vector, image);
    if (calculateLength(vector) === 0) {
      return null;
    }
    if (angle < SAME_LINE_ANGLE || angle > 180 - SAME_LINE_ANGLE) {
      return calculateDotProduct(vector, image) / calculateDotProduct(vector, vector);
    }
    return null;
  }

  const redraw = addLabCanvas(frame.graphs, {
    caption: "$\\mathbf{x}$ and its image $A\\mathbf{x}$",
    description: "A vector x and its image under A, with the eigenvector lines if they are turned on.",
    visibleUnits: 9,
    getHandles: () => [{ title: "Vector x", point: vector, move: (point) => { vector = point; update(); } }],
    getLabels: () => [
      { latex: "\\mathbf{x}", className: "input-vector-value", point: vector },
      { latex: "A\\mathbf{x}", className: "output-vector-value", point: transformPoint(matrix, vector) },
    ],
    draw: (context, view) => {
      if (areLinesVisible) {
        drawEigenvectorLines(context, view, matrix);
      }
      drawArrow(context, view, transformPoint(matrix, vector), COLORS.outputVector);
      drawHandle(context, view, vector, COLORS.inputVector);
      drawArrow(context, view, vector, COLORS.inputVector, true);
    },
  });

  const checkChallenge = addChallenge(frame, {
    prompt: challenge.prompt,
    success: challenge.success,
    isComplete: () => challenge.isComplete(matrix, findEigenvalue()),
  });

  function describeVector() {
    if (calculateLength(vector) === 0) {
      return "$\\mathbf{0}$ is never an eigenvector. Drag $\\mathbf{x}$ away from the origin.";
    }
    const eigenvalue = findEigenvalue();
    if (eigenvalue !== null) {
      return "$A\\mathbf{x}$ stays on the line of $\\mathbf{x}$, so $\\mathbf{x}$ is an eigenvector with $\\lambda = " + formatNumber(eigenvalue) + "$.";
    }
    const angle = calculateAngle(vector, transformPoint(matrix, vector));
    return "$A$ turns $\\mathbf{x}$ by " + formatNumber(angle) + "°, so $\\mathbf{x}$ is not an eigenvector.";
  }

  function describeType() {
    const type = calculateEigen(matrix).type;
    if (type === "defective") {
      return "There is only one eigenvector line, so $A$ is not diagonalizable. The best it can do is a Jordan block.";
    }
    if (type === "complex") {
      return "Every real vector is turned. The eigenvalues are complex.";
    }
    return "There are two eigenvector lines, so $A$ is diagonalizable.";
  }

  function glideTo(newMatrix) {
    glideMatrix(matrix, newMatrix, (step) => { matrix = step; redraw(); }, update);
  }

  function update() {
    redraw();
    showFacts(frame, ["$A = " + createMatrixLatex(matrix) + "$", describeVector(), describeType()]);
    checkChallenge();
  }

  addChoice(frame, "$A$", choices, glideTo);
  addButton(frame, "Show or hide the lines", () => { areLinesVisible = !areLinesVisible; update(); });
  addSandboxButton(frame, () => ({ matrix: matrix, layers: ["grid", "eigenvectors", "testVector"], testVector: vector }));
  update();
  return frame.element;
}

export function createEigenvectorLab() {
  return createLab(
    "Find the lines that stay in place",
    "Drag $\\mathbf{x}$ around the origin and watch $A\\mathbf{x}$. Look for directions where both arrows lie on one line.",
    CHOICES,
    {
      prompt: "Find an eigenvector without turning on the lines.",
      isComplete: (matrix, eigenvalue) => eigenvalue !== null,
      success: "On this line $A$ only stretches. The factor is the eigenvalue.",
    }
  );
}

export function createJordanLab() {
  return createLab(
    "Diagonalizable or defective?",
    "Switch between the two matrices and drag $\\mathbf{x}$. Only one of them has a second eigenvector line.",
    [CHOICES[1], { name: "Diagonalizable, λ = 2 and 3", value: { a: 2, b: 1, c: 0, d: 3 } }],
    {
      prompt: "Choose the diagonalizable matrix and find its second eigenvector line, the one with $\\lambda = 3$.",
      isComplete: (matrix, eigenvalue) => matrix.d === 3 && eigenvalue !== null && Math.abs(eigenvalue - 3) < 0.02,
      success: "The defective matrix has no such second line. As the 3 moves toward 2, the two lines merge into one.",
    }
  );
}
