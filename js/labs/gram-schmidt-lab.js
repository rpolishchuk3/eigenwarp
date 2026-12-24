// Gram-Schmidt on two vectors, one step at a time, with the QR factors.

import { COLORS } from "../colors.js";
import { createMatrixLatex, formatNumber } from "../math-text.js";
import { isClose } from "../math/matrix.js";
import { animate, GLIDE_DURATION } from "../motion.js";
import { addLineToPath, drawArrow, drawHandle, strokePath } from "../shapes.js";
import { calculateCrossProduct, calculateDotProduct, calculateLength, interpolateVectors, scaleVector, subtractVectors } from "../math/vector.js";
import { addLabCanvas } from "./lab-canvas.js";
import { addButton, addSandboxButton, addSlider, createLabFrame, showFacts } from "./lab-frame.js";

const LAST_STEP = 4;

export function createGramSchmidtLab() {
  const frame = createLabFrame(
    "Gram-Schmidt, one step at a time",
    "Drag $\\mathbf{a}_1$ and $\\mathbf{a}_2$, then move through the steps."
  );
  let first = { x: 3, y: 1 };
  let second = { x: 1.5, y: 3 };
  let step = 0;

  // How much of the newest step is visible, from 0 to 1.
  let reveal = 1;

  /**
   * Computes every vector of the process. The vectors must be independent.
   */
  function calculateSteps() {
    const firstUnit = scaleVector(first, 1 / calculateLength(first));
    const overlap = calculateDotProduct(firstUnit, second);
    const projection = scaleVector(firstUnit, overlap);
    const remainder = subtractVectors(second, projection);
    const secondUnit = scaleVector(remainder, 1 / calculateLength(remainder));
    return { firstUnit, overlap, projection, remainder, secondUnit };
  }

  function areIndependent() {
    return !isClose(calculateCrossProduct(first, second), 0);
  }

  const redraw = addLabCanvas(frame.graphs, {
    caption: "From two slanted vectors to two perpendicular unit vectors",
    description: "Two vectors, the projection of the second on the first, and the remainder.",
    visibleUnits: 8,
    getHandles: () => [
      { point: first, move: (point) => { first = point; update(); } },
      { point: second, move: (point) => { second = point; update(); } },
    ],
    getLabels: () => {
      const labels = [
        { latex: "\\mathbf{a}_1", className: "i-hat-value", point: first },
        { latex: "\\mathbf{a}_2", className: "j-hat-value", point: second },
      ];
      if (areIndependent()) {
        const parts = calculateSteps();
        if (step >= 1) {
          labels.push({ latex: "\\mathbf{q}_1", className: "eigenvector-value", point: parts.firstUnit });
        }
        if (step === 2 || step === 3) {
          labels.push({ latex: "\\mathbf{p}", className: "output-vector-value", point: parts.projection });
        }
        if (step === 3) {
          labels.push({ latex: "\\mathbf{w}", className: "input-vector-value", point: parts.remainder });
        }
        if (step === LAST_STEP) {
          labels.push({ latex: "\\mathbf{q}_2", className: "eigenvector-value", point: parts.secondUnit });
        }
      }
      return labels;
    },
    draw: (context, view) => {
      drawHandle(context, view, first, COLORS.iHat);
      drawArrow(context, view, first, COLORS.iHat);
      drawHandle(context, view, second, COLORS.jHat);
      drawArrow(context, view, second, COLORS.jHat);
      if (!areIndependent()) {
        return;
      }

      const parts = calculateSteps();
      if (step === 2 || step === 3) {
        // In step 2 the dashed line drops from the tip, and p grows with it.
        let dropEnd = parts.projection;
        let projection = parts.projection;
        if (step === 2) {
          dropEnd = interpolateVectors(second, parts.projection, reveal);
          projection = scaleVector(parts.projection, reveal);
        }
        drawArrow(context, view, projection, COLORS.outputVector);
        context.setLineDash([7, 5]);
        context.beginPath();
        addLineToPath(context, view, dropEnd, second);
        strokePath(context, COLORS.inputVector, 2);
        context.setLineDash([]);
      }
      if (step === 3) {
        drawArrow(context, view, scaleVector(parts.remainder, reveal), COLORS.inputVector, true);
      }
      if (step === 1) {
        drawArrow(context, view, interpolateVectors(first, parts.firstUnit, reveal), COLORS.eigenvector);
      } else if (step > 1) {
        drawArrow(context, view, parts.firstUnit, COLORS.eigenvector);
      }
      if (step === LAST_STEP) {
        drawArrow(context, view, interpolateVectors(parts.remainder, parts.secondUnit, reveal), COLORS.eigenvector);
      }
    },
  });

  function describeStep() {
    if (!areIndependent()) {
      return ["The two vectors lie on one line. Nothing is left after subtracting the projection, so the process stops."];
    }

    const parts = calculateSteps();
    const firstLength = calculateLength(first);
    const remainderLength = calculateLength(parts.remainder);
    if (step === 0) {
      return ["Step 0. Start with two independent vectors. Their dot product is $" + formatNumber(calculateDotProduct(first, second)) + "$."];
    }
    if (step === 1) {
      return ["Step 1. Divide $\\mathbf{a}_1$ by its length, about $" + formatNumber(firstLength) + "$, to get the unit vector $\\mathbf{q}_1$."];
    }
    if (step === 2) {
      return [
        "Step 2. Find the part of $\\mathbf{a}_2$ along $\\mathbf{q}_1$: $\\mathbf{p} = (\\mathbf{q}_1 \\cdot \\mathbf{a}_2)\\,\\mathbf{q}_1$.",
        "Here $\\mathbf{q}_1 \\cdot \\mathbf{a}_2 \\approx " + formatNumber(parts.overlap) + "$.",
      ];
    }
    if (step === 3) {
      return ["Step 3. Subtract it: $\\mathbf{w} = \\mathbf{a}_2 - \\mathbf{p}$. What is left is perpendicular to $\\mathbf{q}_1$."];
    }

    const q = { a: parts.firstUnit.x, b: parts.secondUnit.x, c: parts.firstUnit.y, d: parts.secondUnit.y };
    const r = { a: firstLength, b: parts.overlap, c: 0, d: remainderLength };
    return [
      "Step 4. Divide $\\mathbf{w}$ by its length to get $\\mathbf{q}_2$. Now both are unit vectors and $\\mathbf{q}_1 \\cdot \\mathbf{q}_2 = 0$.",
      "The numbers you computed are the entries of $R$ in $A = QR$: $Q \\approx " + createMatrixLatex(q) + "$, $R \\approx " + createMatrixLatex(r) + "$",
    ];
  }

  function update() {
    redraw();
    showFacts(frame, describeStep());
  }

  function goToStep(newStep) {
    const oldStep = step;
    step = Math.min(Math.max(newStep, 0), LAST_STEP);
    setSlider(step);
    if (step > oldStep) {
      reveal = 0;
      animate(GLIDE_DURATION, (share) => { reveal = share; redraw(); });
    }
    update();
  }

  const setSlider = addSlider(frame, { label: "Step", min: 0, max: LAST_STEP, step: 1, value: 0, onInput: goToStep });
  addButton(frame, "Back", () => goToStep(step - 1));
  addButton(frame, "Next", () => goToStep(step + 1));
  addSandboxButton(frame, () => ({ matrix: { a: first.x, b: second.x, c: first.y, d: second.y }, layers: ["grid", "area"] }));
  update();
  return frame.element;
}
