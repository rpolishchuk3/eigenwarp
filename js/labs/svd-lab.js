// The singular value decomposition as three moves: turn, stretch, turn.

import { COLORS } from "../colors.js";
import { drawTransformedGrid } from "../drawing.js";
import { interpolateFromIdentity } from "../math/interpolation.js";
import { createMatrixLatex, formatNumber } from "../math-text.js";
import { calculateDeterminant, multiplyMatrices, transformPoint, transposeMatrix } from "../math/matrix.js";
import { animate } from "../motion.js";
import { drawUnitCircle } from "../overlays.js";
import { drawArrow } from "../shapes.js";
import { calculateSvd } from "../math/svd.js";
import { addLabCanvas, glideMatrix } from "./lab-canvas.js";
import { addButton, addChoice, addSandboxButton, addSlider, createLabFrame, showFacts } from "./lab-frame.js";

const LAST_STAGE = 3;

// How long one stage takes, in milliseconds.
const STAGE_DURATION = 700;

const CHOICES = [
  { name: "General matrix", value: { a: 2, b: 1, c: 0.5, d: 1.5 } },
  { name: "Shear", value: { a: 1, b: 1, c: 0, d: 1 } },
  { name: "Rotation", value: { a: 0.6, b: -0.8, c: 0.8, d: 0.6 } },
  { name: "Rank 1", value: { a: 2, b: 1, c: 1, d: 0.5 } },
  { name: "Flips space", value: { a: 1, b: 2, c: 1.5, d: 0.5 } },
];

export function createSvdLab() {
  const frame = createLabFrame(
    "Turn, stretch, turn",
    "Move the slider through the three stages of $A = U\\Sigma V^T$ and follow the unit circle."
  );
  let matrix = CHOICES[0].value;
  let stage = 3;

  /**
   * Returns the matrix at a stage from 0 to 3. V^T acts first, then the
   * stretch, then U.
   */
  function calculateDrawnMatrix() {
    const { u, singularValues, v } = calculateSvd(matrix);
    const stretch = { a: singularValues[0], b: 0, c: 0, d: singularValues[1] };
    const firstMove = interpolateFromIdentity(transposeMatrix(v), Math.min(stage, 1));
    const secondMove = interpolateFromIdentity(stretch, Math.min(Math.max(stage - 1, 0), 1));
    const thirdMove = interpolateFromIdentity(u, Math.max(stage - 2, 0));
    return multiplyMatrices(thirdMove, multiplyMatrices(secondMove, firstMove));
  }

  /**
   * Returns where the two columns of V are at the current stage.
   */
  function getDirections() {
    const { v } = calculateSvd(matrix);
    const drawnMatrix = calculateDrawnMatrix();
    return [transformPoint(drawnMatrix, { x: v.a, y: v.c }), transformPoint(drawnMatrix, { x: v.b, y: v.d })];
  }

  const redraw = addLabCanvas(frame.graphs, {
    caption: "The unit circle becomes an ellipse",
    description: "The unit circle, its image, and the two singular directions.",
    visibleUnits: 7,
    getLabels: () => {
      const [first, second] = getDirections();
      let names = ["\\mathbf{v}_1", "\\mathbf{v}_2"];
      if (stage === 3) {
        names = ["\\sigma_1\\mathbf{u}_1", "\\sigma_2\\mathbf{u}_2"];
      }
      return [
        { latex: names[0], className: "eigenvector-value", point: first },
        { latex: names[1], className: "eigenvector-value", point: second },
      ];
    },
    draw: (context, view) => {
      const drawnMatrix = calculateDrawnMatrix();
      const [first, second] = getDirections();
      drawTransformedGrid(context, view, drawnMatrix);
      drawUnitCircle(context, view, drawnMatrix);
      drawArrow(context, view, first, COLORS.eigenvector);
      drawArrow(context, view, second, COLORS.eigenvector);
    },
  });

  function describeStage() {
    if (stage === 0) {
      return "Start. The two arrows are the columns $\\mathbf{v}_1$ and $\\mathbf{v}_2$ of $V$. They are perpendicular.";
    }
    if (stage <= 1) {
      return "Stage 1, $V^T$: turn the two arrows onto the axes. The circle does not change.";
    }
    if (stage <= 2) {
      return "Stage 2, $\\Sigma$: stretch along the axes. The circle becomes an ellipse.";
    }
    if (calculateDeterminant(matrix) < 0) {
      return "Stage 3, $U$: move the ellipse into place. Here $\\det(A) < 0$, so $U$ is a reflection instead of a rotation.";
    }
    return "Stage 3, $U$: turn the ellipse into place.";
  }

  function glideTo(newMatrix) {
    glideMatrix(matrix, newMatrix, (step) => { matrix = step; redraw(); }, update);
  }

  function update() {
    redraw();
    const { u, singularValues, v } = calculateSvd(matrix);
    const facts = [
      describeStage(),
      "$A = " + createMatrixLatex(matrix) + "$, with $\\sigma_1 \\approx " + formatNumber(singularValues[0]) + "$ and $\\sigma_2 \\approx " + formatNumber(singularValues[1]) + "$",
      "$U \\approx " + createMatrixLatex(u) + "$, $V \\approx " + createMatrixLatex(v) + "$",
    ];
    if (singularValues[1] > 0.000001) {
      facts.push("Condition number: $\\sigma_1 / \\sigma_2 \\approx " + formatNumber(singularValues[0] / singularValues[1]) + "$");
    } else {
      facts.push("$\\sigma_2 = 0$, so the rank is 1 and the ellipse is flat.");
    }
    showFacts(frame, facts);
  }

  addChoice(frame, "$A$", CHOICES, glideTo);
  const setSlider = addSlider(frame, { label: "Stage", min: 0, max: 3, step: 0.02, value: 3, onInput: (value) => { stage = value; update(); } });
  addButton(frame, "Next stage", () => {
    // Go on to the next whole stage, or back to the start after the last one.
    if (stage === LAST_STAGE) {
      stage = 0;
    }
    const start = stage;
    const end = Math.floor(start) + 1;
    const show = (share) => {
      stage = start + share * (end - start);
      setSlider(stage);
      redraw();
    };
    animate(STAGE_DURATION, show, update);
  });
  addSandboxButton(frame, () => ({ matrix: matrix, layers: ["grid", "circle"] }));
  update();
  return frame.element;
}
