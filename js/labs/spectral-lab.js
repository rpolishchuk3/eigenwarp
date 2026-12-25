// Symmetric matrices always have perpendicular eigenvector lines.

import { COLORS } from "../colors.js";
import { calculateEigen } from "../math/eigen.js";
import { createMatrixLatex, formatNumber } from "../number-format.js";
import { drawEigenvectorLines, drawUnitCircle } from "../overlays.js";
import { drawArrow } from "../shapes.js";
import { calculateDotProduct, scaleVector } from "../math/vector.js";
import { addLabCanvas } from "./lab-canvas.js";
import { addChallenge, addChoice, addSandboxButton, addSlider, createLabFrame, showFacts } from "./lab-frame.js";

export function createSpectralLab() {
  const frame = createLabFrame(
    "The right angle that will not break",
    "Move the sliders. While $A$ is symmetric, the eigenvector lines stay perpendicular. Then unlock the matrix."
  );
  const matrix = { a: 2, b: 0.8, c: 0.8, d: -0.6 };
  let isSymmetric = true;
  let hasBrokenAngle = false;

  /**
   * Returns the angle between the eigenvector lines, or null when there are
   * not exactly two of them.
   */
  function calculateLineAngle() {
    const vectors = calculateEigen(matrix).vectors;
    if (vectors.length !== 2) {
      return null;
    }
    const cosine = Math.min(Math.abs(calculateDotProduct(vectors[0], vectors[1])), 1);
    return (Math.acos(cosine) * 180) / Math.PI;
  }

  const redraw = addLabCanvas(frame.graphs, {
    caption: "Eigenvector lines, and the image of the unit circle",
    description: "The eigenvector lines of A and the ellipse that A makes from the unit circle.",
    visibleUnits: 7,
    draw: (context, view) => {
      const eigen = calculateEigen(matrix);
      drawUnitCircle(context, view, matrix);
      drawEigenvectorLines(context, view, matrix);
      eigen.vectors.forEach((vector, index) => {
        drawArrow(context, view, scaleVector(vector, eigen.values[index]), COLORS.eigenvector);
      });
    },
  });

  const checkChallenge = addChallenge(frame, {
    prompt: "Unlock the matrix and make the angle between the lines smaller than 45°.",
    isComplete: () => hasBrokenAngle,
    success: "This is only possible because $A \\neq A^T$. A symmetric matrix never does it.",
  });

  function update() {
    redraw();
    const angle = calculateLineAngle();
    const facts = ["$A = " + createMatrixLatex(matrix) + "$"];
    if (angle !== null) {
      facts.push("The angle between the eigenvector lines is " + formatNumber(angle) + "°.");
      hasBrokenAngle = hasBrokenAngle || angle < 45;
    } else if (isSymmetric) {
      facts.push("$A$ is a multiple of $I$, so every direction is an eigenvector. You can still choose two perpendicular ones.");
    } else {
      facts.push("There are no longer two real eigenvector lines.");
    }
    if (isSymmetric) {
      facts.push("$A = A^T$, so the ellipse and the eigenvectors have the same axes.");
    }
    showFacts(frame, facts);
    checkChallenge();
  }

  addChoice(
    frame,
    "$A$ is",
    [
      { name: "symmetric (locked)", value: true },
      { name: "any matrix (unlocked)", value: false },
    ],
    (newValue) => {
      isSymmetric = newValue;
      if (isSymmetric) {
        matrix.c = matrix.b;
        setLowerEntry(matrix.c);
      }
      update();
    }
  );
  const sliderSize = { min: -2, max: 2, step: 0.1 };
  addSlider(frame, { ...sliderSize, label: "$a$", value: matrix.a, onInput: (value) => { matrix.a = value; update(); } });
  const setUpperEntry = addSlider(frame, {
    ...sliderSize,
    label: "$b$",
    value: matrix.b,
    onInput: (value) => {
      matrix.b = value;
      if (isSymmetric) {
        matrix.c = value;
        setLowerEntry(value);
      }
      update();
    },
  });
  const setLowerEntry = addSlider(frame, {
    ...sliderSize,
    label: "$c$",
    value: matrix.c,
    onInput: (value) => {
      matrix.c = value;
      if (isSymmetric) {
        matrix.b = value;
        setUpperEntry(value);
      }
      update();
    },
  });
  addSlider(frame, { ...sliderSize, label: "$d$", value: matrix.d, onInput: (value) => { matrix.d = value; update(); } });
  addSandboxButton(frame, () => ({ matrix: { ...matrix }, layers: ["grid", "eigenvectors", "circle"] }));
  update();
  return frame.element;
}
