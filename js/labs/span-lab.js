// Which points can two vectors reach? The span as a plane or a line.

import { COLORS } from "../colors.js";
import { drawTransformedGrid } from "../drawing.js";
import {
  addVectors,
  areDependent,
  calculateDotProduct,
  calculateLength,
  isZeroVector,
  scaleVector,
  subtractVectors,
} from "../math/vector.js";
import { createEqualityLatex, createLinearExpression, createPointEqualityLatex } from "../number-format.js";
import { drawLongLine } from "../overlays.js";
import { addLineToPath, drawArrow, drawHandle, strokePath } from "../shapes.js";
import { addLabCanvas } from "./lab-canvas.js";
import { addButton, addChallenge, addSandboxButton, addSlider, createLabFrame, showFacts } from "./lab-frame.js";

const START_FIRST = { x: 2, y: 1 };
const START_SECOND = { x: -1, y: 2 };

// A dragged tip this close to the line of the other vector jumps onto it.
const SNAP_DISTANCE = 0.2;

/**
 * Returns the closest multiple of the direction, in steps of 0.1, if it is
 * near the point. Otherwise it returns the point.
 */
function snapToLine(point, direction) {
  if (isZeroVector(direction)) {
    return point;
  }
  const factor = calculateDotProduct(point, direction) / calculateDotProduct(direction, direction);
  const place = scaleVector(direction, Math.round(factor * 10) / 10);
  if (calculateLength(subtractVectors(point, place)) <= SNAP_DISTANCE) {
    return place;
  }
  return point;
}

/**
 * Describes the relation between two vectors on one line.
 */
function describeDependence(first, second) {
  if (isZeroVector(first) || isZeroVector(second)) {
    return "One vector is $\\mathbf{0}$, so it adds nothing new. The vectors are dependent.";
  }
  const factor = calculateDotProduct(first, second) / calculateDotProduct(first, first);
  return "$\\mathbf{v} = k\\mathbf{u}$ with $k " + createEqualityLatex(factor) + "$. So $k\\mathbf{u} - \\mathbf{v} = \\mathbf{0}$, and the vectors are dependent.";
}

export function createSpanLab() {
  const frame = createLabFrame(
    "Which points can you reach?",
    "You may stretch $\\mathbf{u}$ and $\\mathbf{v}$ by any numbers and add them. Drag the two arrows, and move the sliders."
  );
  let first = START_FIRST;
  let second = START_SECOND;
  let factors = { first: 1, second: 1 };

  function calculateSum() {
    return addVectors(scaleVector(first, factors.first), scaleVector(second, factors.second));
  }

  const redraw = addLabCanvas(frame.graphs, {
    caption: "Every crossing of the grid is a combination $c_1\\mathbf{u} + c_2\\mathbf{v}$ with whole numbers",
    description: "Two vectors u and v, the grid of their combinations, and one combination c1 u + c2 v.",
    visibleUnits: 9,
    getHandles: () => [
      { title: "Vector u", point: first, move: (point) => { first = point; update(); }, snap: (point) => snapToLine(point, second) },
      { title: "Vector v", point: second, move: (point) => { second = point; update(); }, snap: (point) => snapToLine(point, first) },
    ],
    getLabels: () => [
      { latex: "\\mathbf{u}", className: "i-hat-value", point: first },
      { latex: "\\mathbf{v}", className: "j-hat-value", point: second },
      { latex: "c_1\\mathbf{u} + c_2\\mathbf{v}", className: "output-vector-value", point: calculateSum() },
    ],
    draw: (context, view) => {
      if (!areDependent(first, second)) {
        drawTransformedGrid(context, view, { a: first.x, b: second.x, c: first.y, d: second.y });
      } else if (!isZeroVector(first)) {
        drawLongLine(context, view, first, COLORS.transformedGrid, 4);
      } else if (!isZeroVector(second)) {
        drawLongLine(context, view, second, COLORS.transformedGrid, 4);
      }

      // Walk along u first, and then along v.
      const corner = scaleVector(first, factors.first);
      const sum = calculateSum();
      context.setLineDash([7, 5]);
      context.beginPath();
      addLineToPath(context, view, { x: 0, y: 0 }, corner);
      strokePath(context, COLORS.iHat, 2);
      context.beginPath();
      addLineToPath(context, view, corner, sum);
      strokePath(context, COLORS.jHat, 2);
      context.setLineDash([]);

      drawArrow(context, view, sum, COLORS.outputVector);
      drawHandle(context, view, first, COLORS.iHat);
      drawArrow(context, view, first, COLORS.iHat);
      drawHandle(context, view, second, COLORS.jHat);
      drawArrow(context, view, second, COLORS.jHat);
    },
  });

  const checkChallenge = addChallenge(frame, {
    prompt: "Drag $\\mathbf{v}$ onto the line through $\\mathbf{u}$. What happens to the grid?",
    isComplete: () => areDependent(first, second) && !isZeroVector(first) && !isZeroVector(second),
    success: "The grid collapses to one line. Now $\\mathbf{v}$ only repeats the direction of $\\mathbf{u}$, so no choice of $c_1$ and $c_2$ leaves the line.",
  });

  function update() {
    redraw();
    const facts = [
      "$" + createLinearExpression([factors.first, factors.second], ["\\mathbf{u}", "\\mathbf{v}"]) + " " + createPointEqualityLatex(calculateSum()) + "$",
    ];
    if (areDependent(first, second)) {
      if (isZeroVector(first) && isZeroVector(second)) {
        facts.push("The span is only the point $\\mathbf{0}$.");
      } else {
        facts.push("The span is a line.");
      }
      facts.push(describeDependence(first, second));
    } else {
      facts.push("The span is the whole plane. Only $c_1 = c_2 = 0$ gives $\\mathbf{0}$, so the vectors are independent.");
    }
    showFacts(frame, facts);
    checkChallenge();
  }

  const slider = { min: -3, max: 3, step: 0.5, value: 1 };
  const setFirst = addSlider(frame, { ...slider, label: "$c_1$", onInput: (value) => { factors = { ...factors, first: value }; update(); } });
  const setSecond = addSlider(frame, { ...slider, label: "$c_2$", onInput: (value) => { factors = { ...factors, second: value }; update(); } });
  addButton(frame, "Start over", () => {
    first = START_FIRST;
    second = START_SECOND;
    factors = { first: 1, second: 1 };
    setFirst(1);
    setSecond(1);
    update();
  });
  addSandboxButton(frame, () => ({
    mode: "system",
    systemView: "column",
    matrix: { a: first.x, b: second.x, c: first.y, d: second.y },
    target: calculateSum(),
  }));
  update();
  return frame.element;
}
