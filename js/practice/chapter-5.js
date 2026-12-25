// Problem generators for chapter 5, orthogonality and least squares.
//
// Every generator chooses the answer first and builds the question from it,
// so the numbers stay small. js/practice/topics.js describes the result.

import {
  addMultiple,
  apply,
  areVectorsEqual,
  cross,
  dot,
  isEqual,
  isMultiple,
  isZeroVector,
  multiply,
  transpose,
} from "../math/rows.js";
import {
  factorLatex,
  matrixLatex,
  numberField,
  numberLatex,
  pointLatex,
  sumLatex,
  toSandboxMatrix,
  toSandboxVector,
  vectorField,
} from "./format.js";
import { createUntil, pick, randomInteger, randomNonzero, randomVector, shuffle } from "./random.js";

const r = String.raw;

// Vectors that are perpendicular to each other, three at a time.
const ORTHOGONAL_SETS = [
  [[1, 1, 1], [1, -2, 1], [1, 0, -1]],
  [[1, 1, 0], [1, -1, 2], [-1, 1, 1]],
  [[2, 1, 2], [-2, 2, 1], [1, 2, -2]],
  [[1, 0, 1], [1, 1, -1], [-1, 2, 1]],
  [[1, 2, 0], [2, -1, 1], [2, -1, -5]],
];

function createLineProjectionProblem() {
  const direction = pick([[1, 1], [1, 2], [2, 1], [1, -1], [3, 1], [1, 3], [2, -1], [3, 4]]);
  const lengthSquared = dot(direction, direction);
  const factor = randomNonzero(-2, 3);
  const offset = randomNonzero(-2, 2);
  const projection = direction.map((entry) => entry * factor);
  const vector = addMultiple(projection, offset, [-direction[1], direction[0]]);
  const projectionMatrix = direction.map((left) => direction.map((right) => (left * right) / lengthSquared));
  return {
    prompt: [r`Project $\mathbf{b} = ${pointLatex(vector)}$ onto the line through $\mathbf{a} = ${pointLatex(direction)}$.`],
    fields: [vectorField(r`$\mathbf{p} =$`, 2)],
    solution: [projection],
    mistakes: [{ values: [addMultiple(vector, -1, projection)], text: r`This is the error $\mathbf{b} - \mathbf{p}$. The projection lies on the line.` }],
    check: ([value]) => areVectorsEqual(value, projection),
    hint: r`$\mathbf{p} = \dfrac{\mathbf{a} \cdot \mathbf{b}}{\mathbf{a} \cdot \mathbf{a}}\,\mathbf{a}$`,
    steps: [
      r`$\mathbf{a} \cdot \mathbf{b} = ${numberLatex(dot(direction, vector))}$ and $\mathbf{a} \cdot \mathbf{a} = ${lengthSquared}$.`,
      r`$\mathbf{p} = ${numberLatex(factor)} \cdot ${pointLatex(direction)} = ${pointLatex(projection)}$`,
      r`Check: the error $\mathbf{b} - \mathbf{p} = ${pointLatex(addMultiple(vector, -1, projection))}$ is perpendicular to $\mathbf{a}$.`,
    ],
    sandbox: {
      mode: "map",
      matrix: toSandboxMatrix(projectionMatrix),
      testVector: toSandboxVector(vector),
      layers: ["grid", "testVector", "subspaces"],
    },
  };
}

function createComplementProblem() {
  const [first, second] = createUntil(
    () => [randomVector(3, -2, 2), randomVector(3, -2, 2)],
    ([u, v]) => !isZeroVector(cross(u, v))
  );
  const normal = cross(first, second);
  return {
    prompt: [r`$W$ is the span of $${pointLatex(first)}$ and $${pointLatex(second)}$. Find a nonzero vector in $W^\perp$.`],
    fields: [vectorField(r`$\mathbf{n} =$`, 3)],
    solution: [normal],
    check: ([value]) => !isZeroVector(value) && isEqual(dot(value, first), 0) && isEqual(dot(value, second), 0),
    hint: r`A vector in $W^\perp$ has dot product 0 with both spanning vectors.`,
    steps: [
      r`Solve the two equations $\mathbf{n} \cdot ${pointLatex(first)} = 0$ and $\mathbf{n} \cdot ${pointLatex(second)} = 0$, or use the cross product.`,
      r`$\mathbf{n} = ${pointLatex(normal)}$. Every nonzero multiple is also correct.`,
    ],
    sandbox: null,
  };
}

function createTwoStepProblem() {
  const [first, second] = shuffle(pick(ORTHOGONAL_SETS));
  const factor = randomNonzero(-2, 3);
  const slanted = addMultiple(second, factor, first);
  return {
    prompt: [
      r`Apply Gram-Schmidt to $\mathbf{a}_1 = ${pointLatex(first)}$ and $\mathbf{a}_2 = ${pointLatex(slanted)}$. Keep $\mathbf{w}_1 = \mathbf{a}_1$. What is $\mathbf{w}_2$? Any nonzero multiple counts.`,
    ],
    fields: [vectorField(r`$\mathbf{w}_2 =$`, 3)],
    solution: [second],
    mistakes: [{ values: [first.map((entry) => entry * factor)], text: r`This is the projection. Subtract it from $\mathbf{a}_2$.` }],
    check: ([value]) => isMultiple(value, second),
    hint: r`Subtract from $\mathbf{a}_2$ its projection on $\mathbf{w}_1$.`,
    steps: [
      r`$\dfrac{\mathbf{w}_1 \cdot \mathbf{a}_2}{\mathbf{w}_1 \cdot \mathbf{w}_1} = \dfrac{${numberLatex(dot(first, slanted))}}{${numberLatex(dot(first, first))}} = ${numberLatex(factor)}$`,
      r`$\mathbf{w}_2 = \mathbf{a}_2 - ${factorLatex(factor)}\mathbf{w}_1 = ${pointLatex(second)}$`,
      r`Check: $\mathbf{w}_1 \cdot \mathbf{w}_2 = 0$.`,
    ],
    sandbox: null,
  };
}

function createThreeStepProblem() {
  const [first, second, third] = shuffle(pick(ORTHOGONAL_SETS));
  const factors = [randomNonzero(-2, 2), randomNonzero(-2, 2)];
  const slanted = addMultiple(addMultiple(third, factors[0], first), factors[1], second);
  return {
    prompt: [
      r`Two steps of Gram-Schmidt gave the perpendicular vectors $\mathbf{w}_1 = ${pointLatex(first)}$ and $\mathbf{w}_2 = ${pointLatex(second)}$. Do the third step for $\mathbf{a}_3 = ${pointLatex(slanted)}$. Any nonzero multiple counts.`,
    ],
    fields: [vectorField(r`$\mathbf{w}_3 =$`, 3)],
    solution: [third],
    check: ([value]) => isMultiple(value, third),
    hint: r`Subtract the projections on both $\mathbf{w}_1$ and $\mathbf{w}_2$.`,
    steps: [
      r`The factors are $\dfrac{\mathbf{w}_1 \cdot \mathbf{a}_3}{\mathbf{w}_1 \cdot \mathbf{w}_1} = ${numberLatex(factors[0])}$ and $\dfrac{\mathbf{w}_2 \cdot \mathbf{a}_3}{\mathbf{w}_2 \cdot \mathbf{w}_2} = ${numberLatex(factors[1])}$.`,
      r`$\mathbf{w}_3 = \mathbf{a}_3 - ${factorLatex(factors[0])}\mathbf{w}_1 - ${factorLatex(factors[1])}\mathbf{w}_2 = ${pointLatex(third)}$`,
    ],
    sandbox: null,
  };
}

function createPlaneProjectionProblem() {
  const [first, second, normal] = shuffle(pick(ORTHOGONAL_SETS));
  const factors = [randomNonzero(-2, 2), randomNonzero(-2, 2)];
  const projection = addMultiple(first.map((entry) => entry * factors[0]), factors[1], second);
  const vector = addMultiple(projection, pick([-1, 1]), normal);
  return {
    prompt: [
      r`$W$ has the orthogonal basis $\mathbf{u}_1 = ${pointLatex(first)}$, $\mathbf{u}_2 = ${pointLatex(second)}$. Compute $\mathrm{proj}_W(\mathbf{v})$ for $\mathbf{v} = ${pointLatex(vector)}$.`,
    ],
    fields: [vectorField(r`$\mathrm{proj}_W(\mathbf{v}) =$`, 3)],
    solution: [projection],
    check: ([value]) => areVectorsEqual(value, projection),
    hint: r`Project onto $\mathbf{u}_1$ and onto $\mathbf{u}_2$ separately and add the results.`,
    steps: [
      r`$\dfrac{\mathbf{v} \cdot \mathbf{u}_1}{\mathbf{u}_1 \cdot \mathbf{u}_1} = \dfrac{${numberLatex(dot(vector, first))}}{${dot(first, first)}} = ${numberLatex(factors[0])}$ and $\dfrac{\mathbf{v} \cdot \mathbf{u}_2}{\mathbf{u}_2 \cdot \mathbf{u}_2} = \dfrac{${numberLatex(dot(vector, second))}}{${dot(second, second)}} = ${numberLatex(factors[1])}$`,
      r`$\mathrm{proj}_W(\mathbf{v}) = ${sumLatex(factors, [r`\mathbf{u}_1`, r`\mathbf{u}_2`])} = ${pointLatex(projection)}$`,
      r`Check: the error $${pointLatex(addMultiple(vector, -1, projection))}$ is perpendicular to both $\mathbf{u}_1$ and $\mathbf{u}_2$.`,
    ],
    sandbox: null,
  };
}

function createLeastSquaresProblem() {
  const start = pick([-1, 0]);
  const times = [start, start + 1, start + 2];
  const line = [randomInteger(-3, 3), randomNonzero(-3, 3)];

  // (1, -2, 1) is perpendicular to both columns of A, so it is a pure error.
  const error = randomNonzero(-2, 2);
  const values = times.map((time, index) => line[0] + line[1] * time + error * [1, -2, 1][index]);
  const matrix = times.map((time) => [1, time]);
  const left = multiply(transpose(matrix), matrix);
  const right = apply(transpose(matrix), values);
  return {
    prompt: [
      r`Find the least squares line $y = c + mt$ through the points $${times.map((time, index) => pointLatex([time, values[index]])).join(r`,\; `)}$.`,
    ],
    fields: [numberField("$c =$"), numberField("$m =$")],
    solution: line,
    mistakes: [{ values: [line[1], line[0]], text: r`You have the right numbers in the wrong order. $c$ is the value at $t = 0$, and $m$ is the slope.` }],
    check: (answer) => areVectorsEqual(apply(left, answer), right),
    hint: r`Each point gives one equation $c + mt = y$. Then solve $A^TA\hat{\mathbf{x}} = A^T\mathbf{b}$.`,
    steps: [
      r`$A = ${matrixLatex(matrix)}$ and $\mathbf{b} = ${pointLatex(values)}$.`,
      r`The normal equations are $${matrixLatex(left)}\begin{bmatrix} c \\ m \end{bmatrix} = ${matrixLatex(right.map((entry) => [entry]))}$.`,
      r`Their solution is $c = ${numberLatex(line[0])}$ and $m = ${numberLatex(line[1])}$.`,
      r`The errors are $${pointLatex([error, -2 * error, error])}$. They are perpendicular to both columns of $A$.`,
    ],
    sandbox: null,
  };
}

function createFunctionProblem() {
  const end = pick([1, 2, 3]);
  const variants = [
    {
      start: 0,
      first: "x + k",
      second: "1",
      integral: r`\frac{${end * end}}{2} + ${sumLatex([end], ["k"])}`,
      answer: -end / 2,
    },
    {
      start: 0,
      first: "x + k",
      second: "x",
      integral: r`\frac{${end * end * end}}{3} + \frac{${end * end}}{2}k`,
      answer: (-2 * end) / 3,
    },
    {
      start: -end,
      first: "x^2 + k",
      second: "1",
      integral: r`\frac{${2 * end * end * end}}{3} + ${2 * end}k`,
      answer: (-end * end) / 3,
    },
  ];
  const variant = pick(variants);
  return {
    prompt: [
      r`Use $\langle f, g \rangle = \int_{${numberLatex(variant.start)}}^{${end}} f(x)g(x)\,dx$. Find $k$ so that $f(x) = ${variant.first}$ and $g(x) = ${variant.second}$ are orthogonal.`,
    ],
    fields: [numberField("$k =$")],
    solution: [variant.answer],
    mistakes: [{ values: [-variant.answer], text: "Check the sign when you solve for k." }],
    check: ([value]) => isEqual(value, variant.answer),
    hint: r`Multiply $f$ and $g$, integrate, and set the result to 0.`,
    steps: [
      r`$\langle f, g \rangle = \int_{${numberLatex(variant.start)}}^{${end}} (${variant.first}) \cdot ${variant.second}\,dx = ${variant.integral}$`,
      r`This is 0 for $k = ${numberLatex(variant.answer)}$.`,
    ],
    sandbox: null,
  };
}

export const CHAPTER_5_TOPICS = [
  { id: "line-projection", title: "Project onto a line", places: [["orthogonality", "dot-products"]], generate: createLineProjectionProblem },
  { id: "orthogonal-complement", title: "Orthogonal complement", places: [["orthogonality", "dot-products"]], generate: createComplementProblem },
  { id: "gram-schmidt-two", title: "Gram-Schmidt, second step", places: [["orthogonality", "gram-schmidt"]], generate: createTwoStepProblem },
  { id: "gram-schmidt-three", title: "Gram-Schmidt, third step", places: [["orthogonality", "gram-schmidt"]], generate: createThreeStepProblem },
  { id: "plane-projection", title: "Project onto a plane", places: [["orthogonality", "projections"]], generate: createPlaneProjectionProblem },
  { id: "least-squares", title: "Least squares line", places: [["orthogonality", "least-squares"]], generate: createLeastSquaresProblem },
  { id: "orthogonal-functions", title: "Orthogonal functions", places: [["orthogonality", "inner-products"]], generate: createFunctionProblem },
];
