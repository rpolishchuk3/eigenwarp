// Shows that the order of two matrices matters.

import { drawTransformedGrid } from "../drawing.js";
import { interpolateFromIdentity } from "../math/interpolation.js";
import { createMatrixLatex, formatNumber } from "../math-text.js";
import { calculateDeterminant, isClose, multiplyMatrices, transformPoint } from "../math/matrix.js";
import { COLORS } from "../colors.js";
import { drawUnitSquare } from "../overlays.js";
import { drawArrow } from "../shapes.js";
import { addLabCanvas } from "./lab-canvas.js";
import { addChallenge, addChoice, addSandboxButton, addSlider, createLabFrame, showFacts } from "./lab-frame.js";

const CHOICES = [
  { name: "Rotate 90°", value: { a: 0, b: -1, c: 1, d: 0 } },
  { name: "Shear", value: { a: 1, b: 1, c: 0, d: 1 } },
  { name: "Stretch x by 2", value: { a: 2, b: 0, c: 0, d: 1 } },
  { name: "Reflect over the x-axis", value: { a: 1, b: 0, c: 0, d: -1 } },
  { name: "Scale by 1.5", value: { a: 1.5, b: 0, c: 0, d: 1.5 } },
  { name: "Project onto the x-axis", value: { a: 1, b: 0, c: 0, d: 0 } },
];

/**
 * Returns the matrix at a time from 0 to 2. The first matrix acts between
 * times 0 and 1, and the second one between times 1 and 2.
 */
function composeAtTime(first, second, time) {
  const firstPart = interpolateFromIdentity(first, Math.min(time, 1));
  const secondPart = interpolateFromIdentity(second, Math.max(time - 1, 0));
  return multiplyMatrices(secondPart, firstPart);
}

export function createCompositionLab() {
  const frame = createLabFrame(
    "Does the order matter?",
    "Choose two matrices and move the slider. Each side applies them in a different order."
  );
  let first = CHOICES[0].value;
  let second = CHOICES[1].value;
  let time = 2;

  function addSide(caption, description, getMatrix) {
    return addLabCanvas(frame.graphs, {
      caption: caption,
      description: description,
      visibleUnits: 8,
      getLabels: () => [
        { latex: "\\hat{\\imath}", className: "i-hat-value", point: transformPoint(getMatrix(), { x: 1, y: 0 }) },
        { latex: "\\hat{\\jmath}", className: "j-hat-value", point: transformPoint(getMatrix(), { x: 0, y: 1 }) },
      ],
      draw: (context, view) => {
        const matrix = getMatrix();
        drawTransformedGrid(context, view, matrix);
        drawUnitSquare(context, view, matrix);
        drawArrow(context, view, transformPoint(matrix, { x: 1, y: 0 }), COLORS.iHat);
        drawArrow(context, view, transformPoint(matrix, { x: 0, y: 1 }), COLORS.jHat);
      },
    });
  }

  const redrawLeft = addSide("First $A$, then $B$: this is $BA$", "Space after A and then B.", () => composeAtTime(first, second, time));
  const redrawRight = addSide("First $B$, then $A$: this is $AB$", "Space after B and then A.", () => composeAtTime(second, first, time));

  function areProductsEqual() {
    const left = multiplyMatrices(second, first);
    const right = multiplyMatrices(first, second);
    return isClose(left.a, right.a) && isClose(left.b, right.b) && isClose(left.c, right.c) && isClose(left.d, right.d);
  }

  const checkChallenge = addChallenge(frame, {
    prompt: "Find two different matrices in the lists for which $AB = BA$.",
    isComplete: () => first !== second && areProductsEqual(),
    success: "They commute. Scaling evenly commutes with everything, and two stretches along the same axes commute too.",
  });

  function update() {
    redrawLeft();
    redrawRight();
    const firstDeterminant = calculateDeterminant(first);
    const secondDeterminant = calculateDeterminant(second);
    let verdict = "Here $AB \\neq BA$.";
    if (areProductsEqual()) {
      verdict = "Here $AB = BA$.";
    }
    showFacts(frame, [
      "$BA = " + createMatrixLatex(multiplyMatrices(second, first)) + "$ and $AB = " + createMatrixLatex(multiplyMatrices(first, second)) + "$. " + verdict,
      "Both have determinant $\\det(A)\\det(B) = (" + formatNumber(firstDeterminant) + ")(" + formatNumber(secondDeterminant) + ") = " + formatNumber(firstDeterminant * secondDeterminant) + "$.",
    ]);
    checkChallenge();
  }

  addChoice(frame, "$A$", CHOICES, (matrix) => { first = matrix; update(); });
  // Start the second list at the shear, so the lab opens with AB and BA different.
  const secondChoices = [CHOICES[1], CHOICES[0], ...CHOICES.slice(2)];
  addChoice(frame, "$B$", secondChoices, (matrix) => { second = matrix; update(); });
  addSlider(frame, { label: "Step", min: 0, max: 2, step: 0.02, value: 2, onInput: (value) => { time = value; update(); } });
  addSandboxButton(frame, () => ({ matrix: multiplyMatrices(second, first), layers: ["grid", "area"] }));
  update();
  return frame.element;
}
