// Projects a function onto polynomials, with Gram-Schmidt on 1, x, x^2, ...
// A polynomial is stored as a list of coefficients, lowest power first.

import { COLORS } from "../colors.js";
import { createLinearExpression, formatNumber } from "../math-text.js";
import { strokePath } from "../shapes.js";
import { mathToScreen } from "../view.js";
import { addLabCanvas } from "./lab-canvas.js";
import { addChoice, addSlider, createLabFrame, showFacts } from "./lab-frame.js";

const MAX_DEGREE = 5;
const INTEGRATION_STEPS = 400;

const FUNCTIONS = [
  { name: "sin(πx)", value: (x) => Math.sin(Math.PI * x) },
  { name: "|x|", value: (x) => Math.abs(x) },
  { name: "e^(x − 1)", value: (x) => Math.exp(x - 1) },
];

/**
 * Approximates the integral of a function from -1 to 1 with Simpson's rule.
 */
function integrate(evaluate) {
  const width = 2 / INTEGRATION_STEPS;
  let sum = evaluate(-1) + evaluate(1);
  for (let index = 1; index < INTEGRATION_STEPS; index++) {
    let weight = 4;
    if (index % 2 === 0) {
      weight = 2;
    }
    sum = sum + weight * evaluate(-1 + index * width);
  }
  return (sum * width) / 3;
}

function evaluatePolynomial(coefficients, x) {
  let sum = 0;
  let power = 1;
  for (const coefficient of coefficients) {
    sum = sum + coefficient * power;
    power = power * x;
  }
  return sum;
}

/**
 * Runs Gram-Schmidt on 1, x, x^2 and so on. The inner product of f and g is
 * the integral of f(x) g(x) from -1 to 1.
 */
function createOrthogonalPolynomials() {
  const polynomials = [];
  for (let degree = 0; degree <= MAX_DEGREE; degree++) {
    let current = new Array(MAX_DEGREE + 1).fill(0);
    current[degree] = 1;

    // Subtract the projection on every earlier polynomial.
    for (const earlier of polynomials) {
      const overlap = integrate((x) => Math.pow(x, degree) * evaluatePolynomial(earlier, x));
      const squaredLength = integrate((x) => evaluatePolynomial(earlier, x) ** 2);
      current = current.map((coefficient, power) => coefficient - (overlap / squaredLength) * earlier[power]);
    }
    polynomials.push(current);
  }
  return polynomials;
}

export function createFunctionLab() {
  const frame = createLabFrame(
    "Functions behave like arrows",
    "Choose a function and raise the degree. The violet curve is the closest polynomial of that degree on $[-1, 1]$."
  );
  const basis = createOrthogonalPolynomials();
  let target = FUNCTIONS[0].value;
  let degree = 1;

  /**
   * Adds up the projections of the target on the first basis polynomials.
   */
  function calculateProjection() {
    let sum = new Array(MAX_DEGREE + 1).fill(0);
    for (const polynomial of basis.slice(0, degree + 1)) {
      const overlap = integrate((x) => target(x) * evaluatePolynomial(polynomial, x));
      const squaredLength = integrate((x) => evaluatePolynomial(polynomial, x) ** 2);
      sum = sum.map((coefficient, power) => coefficient + (overlap / squaredLength) * polynomial[power]);
    }
    return sum;
  }

  function drawCurve(context, view, evaluate, color, lineWidth) {
    context.beginPath();
    for (let x = -1; x <= 1.0001; x = x + 0.01) {
      const pixel = mathToScreen(view, { x: x, y: evaluate(x) });
      context.lineTo(pixel.x, pixel.y);
    }
    strokePath(context, color, lineWidth);
  }

  let projection = calculateProjection();
  const redraw = addLabCanvas(frame.graphs, {
    caption: "The function (black, dashed) and its projection (violet)",
    description: "A function on the interval from -1 to 1 and its best polynomial approximation.",
    visibleUnits: 2.7,
    draw: (context, view) => {
      drawCurve(context, view, (x) => evaluatePolynomial(projection, x), COLORS.outputVector, 4);
      context.setLineDash([8, 6]);
      drawCurve(context, view, target, COLORS.inputVector, 2.5);
      context.setLineDash([]);
    },
  });

  function update() {
    projection = calculateProjection();
    redraw();
    const squaredError = integrate((x) => (target(x) - evaluatePolynomial(projection, x)) ** 2);
    const symbols = ["", "x", "x^2", "x^3", "x^4", "x^5"];
    showFacts(frame, [
      "Projection: $p(x) \\approx " + createLinearExpression(projection, symbols) + "$",
      "Length of the error: $\\|f - p\\| = \\sqrt{\\int_{-1}^{1} (f - p)^2\\,dx} \\approx " + formatNumber(Math.sqrt(squaredError)) + "$",
      "Gram-Schmidt turns $1, x, x^2$ into $1, x, x^2 - \\tfrac{1}{3}$. Up to scaling, these are the Legendre polynomials.",
    ]);
  }

  addChoice(frame, "$f(x)$", FUNCTIONS, (newTarget) => { target = newTarget; update(); });
  addSlider(frame, { label: "Degree", min: 0, max: MAX_DEGREE, step: 1, value: 1, onInput: (value) => { degree = value; update(); } });
  update();
  return frame.element;
}
