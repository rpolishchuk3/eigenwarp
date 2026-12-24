// Level curves of a quadratic form and its principal axes.

import { COLORS } from "../colors.js";
import { createLinearExpression, createMatrixLatex } from "../math-text.js";
import { isClose } from "../math/matrix.js";
import { drawLongLine } from "../overlays.js";
import { strokePath } from "../shapes.js";
import { diagonalizeSymmetric } from "../math/svd.js";
import { mathToScreen } from "../view.js";
import { addLabCanvas } from "./lab-canvas.js";
import { addChallenge, addSandboxButton, addSlider, createLabFrame, showFacts } from "./lab-frame.js";

const POSITIVE_LEVELS = [1, 3, 6, 10];
const ANGLE_STEPS = 720;
const MAX_RADIUS = 60;

export function createQuadraticFormLab() {
  const frame = createLabFrame(
    "Quadratic forms and their axes",
    "Move the sliders for $q(x, y) = ax^2 + 2bxy + cy^2$ and watch the level curves."
  );
  let matrix = { a: 2, b: 0.5, c: 0.5, d: 1 };

  /**
   * Draws the curve q(x, y) = level. On a ray at a given angle,
   * q = radius^2 * q(cos, sin), which gives the radius directly.
   */
  function drawLevelCurve(context, view, level, color) {
    context.beginPath();
    let isDrawing = false;
    for (let step = 0; step <= ANGLE_STEPS; step++) {
      const angle = (step / ANGLE_STEPS) * 2 * Math.PI;
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      const squaredRadius = level / (matrix.a * x * x + 2 * matrix.b * x * y + matrix.d * y * y);

      // The curve does not cross this ray, or crosses it far off screen.
      if (!(squaredRadius > 0) || squaredRadius > MAX_RADIUS * MAX_RADIUS) {
        isDrawing = false;
        continue;
      }
      const radius = Math.sqrt(squaredRadius);
      const pixel = mathToScreen(view, { x: x * radius, y: y * radius });
      if (isDrawing) {
        context.lineTo(pixel.x, pixel.y);
      } else {
        context.moveTo(pixel.x, pixel.y);
        isDrawing = true;
      }
    }
    strokePath(context, color, 2.5);
  }

  const redraw = addLabCanvas(frame.graphs, {
    caption: "Solid: $q = 1, 3, 6, 10$. Dashed: $q = -1, -3, -6, -10$. Straight lines: principal axes",
    description: "Level curves of a quadratic form with its two perpendicular principal axes.",
    visibleUnits: 7,
    draw: (context, view) => {
      for (const vector of diagonalizeSymmetric(matrix).vectors) {
        drawLongLine(context, view, vector, COLORS.eigenvector, 2.5);
      }
      for (const level of POSITIVE_LEVELS) {
        drawLevelCurve(context, view, level, COLORS.iHat);
      }
      context.setLineDash([8, 5]);
      for (const level of POSITIVE_LEVELS) {
        drawLevelCurve(context, view, -level, COLORS.flippedArea);
      }
      context.setLineDash([]);
    },
  });

  function describeType([larger, smaller]) {
    if (isClose(larger, 0) && isClose(smaller, 0)) {
      return "The form is zero everywhere.";
    }
    if (isClose(larger, 0) || isClose(smaller, 0)) {
      return "One eigenvalue is 0, so the form is semidefinite. Its graph is a trough, constant along one axis.";
    }
    if (smaller > 0) {
      return "Both eigenvalues are positive, so the form is positive definite. Its graph is a bowl, and the curves are ellipses.";
    }
    if (larger < 0) {
      return "Both eigenvalues are negative, so the form is negative definite. Its graph is an upside-down bowl.";
    }
    return "The eigenvalues have opposite signs, so the form is indefinite. Its graph is a saddle, and the curves are hyperbolas.";
  }

  const checkChallenge = addChallenge(frame, {
    prompt: "Keep $a$ and $c$ positive, but turn the ellipses into hyperbolas.",
    isComplete: () => matrix.a > 0 && matrix.d > 0 && matrix.a * matrix.d - matrix.b * matrix.b < 0,
    success: "Positive squares are not enough. Once $b^2 > ac$, the determinant is negative and one eigenvalue changes sign.",
  });

  function update() {
    redraw();
    const { values } = diagonalizeSymmetric(matrix);
    showFacts(frame, [
      "$q = \\mathbf{x}^T A\\mathbf{x} = " + createLinearExpression([matrix.a, 2 * matrix.b, matrix.d], ["x^2", "xy", "y^2"]) + "$ with $A = " + createMatrixLatex(matrix) + "$",
      "Along the principal axes the mixed term disappears: $q \\approx " + createLinearExpression(values, ["u^2", "v^2"]) + "$",
      describeType(values),
    ]);
    checkChallenge();
  }

  addSlider(frame, { label: "$a$", min: -3, max: 3, step: 0.1, value: 2, onInput: (value) => { matrix = { ...matrix, a: value }; update(); } });
  addSlider(frame, { label: "$b$", min: -3, max: 3, step: 0.1, value: 0.5, onInput: (value) => { matrix = { ...matrix, b: value, c: value }; update(); } });
  addSlider(frame, { label: "$c$", min: -3, max: 3, step: 0.1, value: 1, onInput: (value) => { matrix = { ...matrix, d: value }; update(); } });
  addSandboxButton(frame, () => ({ matrix: matrix, layers: ["grid", "eigenvectors", "circle"] }));
  update();
  return frame.element;
}
