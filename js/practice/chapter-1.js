// Problem generators for chapter 1, vectors and systems.
//
// Every generator chooses the answer first and builds the question from it,
// so the numbers stay small. js/practice/topics.js describes the result.

import {
  addMultiple,
  apply,
  areVectorsEqual,
  cross,
  determinant2,
  dot,
  isEqual,
  isZeroVector,
  multiply,
  transpose,
} from "../math/rows.js";
import {
  choiceField,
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
import {
  createUntil,
  pick,
  randomInteger,
  randomLowerMatrix,
  randomNonzero,
  randomVector,
} from "./random.js";

const r = String.raw;

function createSystemLatex(rows, symbols) {
  const lines = rows.map((row) => sumLatex(row.slice(0, -1), symbols) + " &= " + numberLatex(row[row.length - 1]));
  return r`\begin{aligned} ${lines.join(r` \\ `)} \end{aligned}`;
}

function createParameterProblem() {
  const firstRow = [randomInteger(1, 3), randomNonzero(-3, 3)];
  const factor = pick([-2, -1, 2, 3]);
  const value = randomNonzero(-4, 4);
  const criticalValue = factor * firstRow[1];
  const isConsistent = Math.random() < 0.5;
  let secondValue = factor * value;
  if (!isConsistent) {
    secondValue = secondValue + randomNonzero(-3, 3);
  }
  let conclusion = r`These differ, so subtracting gives $0 = ${numberLatex(secondValue - factor * value)}$ and there is no solution.`;
  if (isConsistent) {
    conclusion = "These agree, so the second equation is redundant and there are infinitely many solutions.";
  }
  const options = ["No solution", "Infinitely many solutions"];
  const secondLatex = sumLatex([factor * firstRow[0]], ["x"]) + r` + ky &= ` + numberLatex(secondValue);
  return {
    prompt: [
      r`For exactly one value of $k$, this system does not have a unique solution. Find that value. What happens then?`,
    ],
    formula: r`\begin{aligned} ${sumLatex(firstRow, ["x", "y"])} &= ${numberLatex(value)} \\ ${secondLatex} \end{aligned}`,
    fields: [numberField("$k =$"), choiceField("For this $k$ the system has", options)],
    solution: [criticalValue, Number(isConsistent)],
    check: ([k, outcome]) => isEqual(k, criticalValue) && outcome === Number(isConsistent),
    hint: r`There is no unique solution when the left side of the second equation is a multiple of the left side of the first one.`,
    steps: [
      r`Compare the $x$ terms. The second equation has ${numberLatex(factor)} times as many as the first.`,
      r`The left sides are multiples of each other when $k = ${factorLatex(factor)} \cdot ${factorLatex(firstRow[1])} = ${numberLatex(criticalValue)}$. This is also where the determinant is 0.`,
      r`Multiply the first equation by $${numberLatex(factor)}$. Its right side becomes $${numberLatex(factor * value)}$, and the second equation has $${numberLatex(secondValue)}$.`,
      conclusion,
    ],
    sandbox: {
      mode: "system",
      systemView: "row",
      matrix: { a: firstRow[0], b: firstRow[1], c: factor * firstRow[0], d: criticalValue },
      target: { x: value, y: secondValue },
    },
  };
}

function createCombinationProblem() {
  const [first, second] = createUntil(
    () => [randomVector(2, -3, 4), randomVector(2, -3, 4)],
    ([u, v]) => determinant2([u, v]) !== 0 && !u.includes(0)
  );
  const factors = [randomNonzero(-3, 3), randomNonzero(-3, 3)];
  const matrix = transpose([first, second]);
  const target = apply(matrix, factors);
  const determinant = determinant2(matrix);
  return {
    prompt: [
      r`Write $\mathbf{b} = ${pointLatex(target)}$ as a combination $c_1\mathbf{u} + c_2\mathbf{v}$ of $\mathbf{u} = ${pointLatex(first)}$ and $\mathbf{v} = ${pointLatex(second)}$.`,
    ],
    fields: [numberField("$c_1 =$"), numberField("$c_2 =$")],
    solution: factors,
    mistakes: [{ values: [factors[1], factors[0]], text: r`These are the right numbers in the wrong order. $c_1$ belongs to $\mathbf{u}$.` }],
    check: (values) => areVectorsEqual(values, factors),
    hint: r`The unknowns $c_1$ and $c_2$ solve a system whose columns are $\mathbf{u}$ and $\mathbf{v}$.`,
    steps: [
      r`Solve $${matrixLatex(matrix)}\begin{bmatrix} c_1 \\ c_2 \end{bmatrix} = ${matrixLatex(target.map((entry) => [entry]))}$.`,
      r`The determinant is $${numberLatex(determinant)}$, so there is exactly one solution.`,
      r`Row reduction gives $c_1 = ${numberLatex(factors[0])}$ and $c_2 = ${numberLatex(factors[1])}$.`,
      r`Check: $${factorLatex(factors[0])}${pointLatex(first)} + ${factorLatex(factors[1])}${pointLatex(second)} = ${pointLatex(target)}$.`,
    ],
    sandbox: { mode: "system", systemView: "column", matrix: toSandboxMatrix(matrix), target: toSandboxVector(target) },
  };
}

function createIndependenceProblem() {
  const first = randomVector(2, 1, 4);
  const factor = pick([-3, -2, 2, 3]);
  const k = factor * first[1];
  return {
    prompt: [
      r`For which $k$ are $\mathbf{u} = ${pointLatex(first)}$ and $\mathbf{v} = (${numberLatex(factor * first[0])}, k)$ linearly dependent?`,
    ],
    fields: [numberField("$k =$")],
    solution: [k],
    mistakes: [{ values: [-k], text: r`Check the sign. The same factor must multiply both entries of $\mathbf{u}$.` }],
    check: ([value]) => isEqual(value, k),
    hint: r`Two vectors are dependent when one is a multiple of the other.`,
    steps: [
      r`The first entries give the only possible factor: $${numberLatex(factor * first[0])} = ${factorLatex(factor)} \cdot ${first[0]}$.`,
      r`So $\mathbf{v} = ${numberLatex(factor)}\mathbf{u}$, and $k = ${factorLatex(factor)} \cdot ${first[1]} = ${numberLatex(k)}$.`,
      r`Then $${sumLatex([factor, -1], [r`\mathbf{u}`, r`\mathbf{v}`])} = \mathbf{0}$ is a combination with factors that are not 0. For any other $k$ the span is the whole plane.`,
    ],
    sandbox: {
      mode: "system",
      systemView: "column",
      matrix: { a: first[0], b: factor * first[0], c: first[1], d: k },
      target: { x: 0, y: 0 },
    },
  };
}

function createSpanProblem() {
  const [first, second] = createUntil(
    () => [randomVector(3, -2, 3), randomVector(3, -2, 3)],
    ([u, v]) => !isZeroVector(cross(u, v))
  );
  const factors = [randomNonzero(-2, 3), randomNonzero(-2, 3)];
  const isInSpan = Math.random() < 0.5;
  const normal = cross(first, second);
  let target = addMultiple(first.map((entry) => entry * factors[0]), factors[1], second);
  let conclusion = r`This is 0, so $\mathbf{b}$ is in the plane. In fact $\mathbf{b} = ${sumLatex(factors, [r`\mathbf{u}`, r`\mathbf{v}`])}$.`;
  if (!isInSpan) {
    conclusion = r`This is not 0, so $\mathbf{b}$ is not in the plane, and the system has no solution.`;
    const position = normal.findIndex((entry) => entry !== 0);
    target = target.map((entry, index) => entry + Number(index === position));
  }
  return {
    prompt: [
      r`Is $\mathbf{b} = ${pointLatex(target)}$ in the span of $\mathbf{u} = ${pointLatex(first)}$ and $\mathbf{v} = ${pointLatex(second)}$?`,
    ],
    fields: [choiceField("", ["Yes", "No"])],
    solution: [Number(!isInSpan)],
    check: ([choice]) => choice === Number(!isInSpan),
    hint: r`Row reduce $[\mathbf{u} \;\; \mathbf{v} \mid \mathbf{b}]$, or test $\mathbf{b}$ against the normal vector $\mathbf{u} \times \mathbf{v}$.`,
    steps: [
      r`The span is a plane through the origin with normal $\mathbf{n} = \mathbf{u} \times \mathbf{v} = ${pointLatex(normal)}$.`,
      r`$\mathbf{n} \cdot \mathbf{b} = ${numberLatex(dot(normal, target))}$.`,
      conclusion,
    ],
    sandbox: null,
  };
}

function createSolveProblem() {
  const upper = [
    [1, randomInteger(-2, 2), randomInteger(-2, 2)],
    [0, 1, randomInteger(-2, 2)],
    [0, 0, pick([1, -1, 2])],
  ];
  const matrix = multiply(randomLowerMatrix(), upper);
  const answer = randomVector(3, -3, 3);
  const target = apply(matrix, answer);
  const reducedTarget = apply(upper, answer);
  return {
    prompt: [r`Solve the system by row reduction.`],
    formula: createSystemLatex(matrix.map((row, index) => [...row, target[index]]), ["x_1", "x_2", "x_3"]),
    fields: [vectorField(r`$\mathbf{x} =$`, 3)],
    solution: [answer],
    check: ([vector]) => areVectorsEqual(apply(matrix, vector), target),
    hint: r`Use row 1 to clear the first column, then row 2 to clear the second one.`,
    steps: [
      r`Clearing below the pivots gives $${createSystemLatex(upper.map((row, index) => [...row, reducedTarget[index]]), ["x_1", "x_2", "x_3"])}$.`,
      r`The last row gives $x_3 = ${numberLatex(answer[2])}$.`,
      r`Back substitution gives $x_2 = ${numberLatex(answer[1])}$ and then $x_1 = ${numberLatex(answer[0])}$.`,
    ],
    sandbox: null,
  };
}

function createGeneralSolutionProblem() {
  const [p, q] = [randomNonzero(-3, 3), randomNonzero(-3, 3)];
  const [first, second] = [randomInteger(-4, 4), randomInteger(-4, 4)];
  const reduced = [
    [1, 0, p, first],
    [0, 1, q, second],
  ];
  const factor = randomNonzero(-2, 3);
  const rows = [reduced[0], addMultiple(reduced[1], factor, reduced[0])];
  const matrix = rows.map((row) => row.slice(0, 3));
  const target = rows.map((row) => row[3]);
  return {
    prompt: [r`Describe all solutions as $\mathbf{x} = \mathbf{p} + s\mathbf{h}$. Any correct $\mathbf{p}$ and $\mathbf{h}$ count.`],
    formula: createSystemLatex(rows, ["x_1", "x_2", "x_3"]),
    fields: [vectorField(r`$\mathbf{p} =$`, 3), vectorField(r`$\mathbf{h} =$`, 3)],
    solution: [[first, second, 0], [-p, -q, 1]],
    check: ([particular, homogeneous]) =>
      areVectorsEqual(apply(matrix, particular), target) &&
      isZeroVector(apply(matrix, homogeneous)) &&
      !isZeroVector(homogeneous),
    hint: r`There are 3 unknowns and 2 pivots, so $x_3 = s$ is free.`,
    steps: [
      r`Subtract ${numberLatex(factor)} times row 1 from row 2. This gives $${createSystemLatex(reduced, ["x_1", "x_2", "x_3"])}$.`,
      r`Set $x_3 = s$. Then $x_1 = ${sumLatex([first, -p], ["", "s"])}$ and $x_2 = ${sumLatex([second, -q], ["", "s"])}$.`,
      r`So $\mathbf{x} = ${pointLatex([first, second, 0])} + s${pointLatex([-p, -q, 1])}$. The first vector is one solution, and the second one solves $A\mathbf{h} = \mathbf{0}$.`,
    ],
    sandbox: null,
  };
}

function createOrthogonalParameterProblem() {
  const k = randomInteger(-4, 4);
  const [a, d] = [randomNonzero(-3, 3), randomNonzero(-3, 3)];
  const c = pick([1, -1, 2]);
  const e = pick([1, -1]);
  const b = -(k * c + a * d) * e;
  return {
    prompt: [
      r`Find $k$ so that $\mathbf{u} = (k, ${numberLatex(a)}, ${numberLatex(b)})$ and $\mathbf{v} = ${pointLatex([c, d, e])}$ are perpendicular.`,
    ],
    fields: [numberField("$k =$")],
    solution: [k],
    mistakes: [{ values: [-k], text: "Check the sign when you move the number to the other side." }],
    check: ([value]) => isEqual(value * c + a * d + b * e, 0),
    hint: r`Perpendicular vectors have dot product 0.`,
    steps: [
      r`$\mathbf{u} \cdot \mathbf{v} = ${factorLatex(c)} \cdot k + ${factorLatex(a)} \cdot ${factorLatex(d)} + ${factorLatex(b)} \cdot ${factorLatex(e)} = ${sumLatex([c, a * d + b * e], ["k", ""])}$.`,
      r`Setting this to 0 gives $k = ${numberLatex(k)}$.`,
    ],
    sandbox: null,
  };
}

function createCrossProductProblem() {
  const [first, second] = createUntil(
    () => [randomVector(3, -3, 3), randomVector(3, -3, 3)],
    ([u, v]) => !isZeroVector(cross(u, v))
  );
  const normal = cross(first, second);
  const point = randomVector(3, -2, 2);
  return {
    prompt: [
      r`A plane contains the directions $\mathbf{u} = ${pointLatex(first)}$ and $\mathbf{v} = ${pointLatex(second)}$. Compute the normal vector $\mathbf{u} \times \mathbf{v}$.`,
    ],
    fields: [vectorField(r`$\mathbf{u} \times \mathbf{v} =$`, 3)],
    solution: [normal],
    mistakes: [
      { values: [normal.map((entry) => -entry)], text: r`This is $\mathbf{v} \times \mathbf{u}$. Swapping the order changes every sign.` },
      { values: [[normal[0], -normal[1], normal[2]]], text: r`Check the sign of the second entry. It is $u_3v_1 - u_1v_3$.` },
    ],
    check: ([vector]) => areVectorsEqual(vector, normal),
    hint: r`$\mathbf{u} \times \mathbf{v} = (u_2v_3 - u_3v_2,\; u_3v_1 - u_1v_3,\; u_1v_2 - u_2v_1)$`,
    steps: [
      r`$u_2v_3 - u_3v_2 = ${factorLatex(first[1])} \cdot ${factorLatex(second[2])} - ${factorLatex(first[2])} \cdot ${factorLatex(second[1])} = ${numberLatex(normal[0])}$`,
      r`$u_3v_1 - u_1v_3 = ${factorLatex(first[2])} \cdot ${factorLatex(second[0])} - ${factorLatex(first[0])} \cdot ${factorLatex(second[2])} = ${numberLatex(normal[1])}$`,
      r`$u_1v_2 - u_2v_1 = ${factorLatex(first[0])} \cdot ${factorLatex(second[1])} - ${factorLatex(first[1])} \cdot ${factorLatex(second[0])} = ${numberLatex(normal[2])}$`,
      r`Check with dot products: both $\mathbf{u}$ and $\mathbf{v}$ give 0. The plane with these directions through $${pointLatex(point)}$ is $${sumLatex(normal, ["x", "y", "z"])} = ${numberLatex(dot(normal, point))}$.`,
    ],
    sandbox: null,
  };
}

export const CHAPTER_1_TOPICS = [
  { id: "linear-combinations", title: "Write a vector as a combination", places: [["systems", "vectors"]], generate: createCombinationProblem },
  { id: "independence", title: "Dependent or independent?", places: [["systems", "vectors"]], generate: createIndependenceProblem },
  { id: "in-the-span", title: "Is the vector in the span?", places: [["systems", "vectors"]], generate: createSpanProblem },
  { id: "parameter-systems", title: "Systems with a parameter", places: [["systems", "two-pictures"]], generate: createParameterProblem },
  { id: "row-reduction", title: "Solve by row reduction", places: [["systems", "row-reduction"]], generate: createSolveProblem },
  { id: "general-solution", title: "Describe all solutions", places: [["systems", "solution-sets"]], generate: createGeneralSolutionProblem },
  { id: "perpendicular-parameter", title: "Make two vectors perpendicular", places: [["systems", "lines-and-planes"]], generate: createOrthogonalParameterProblem },
  { id: "cross-product", title: "Normal vector of a plane", places: [["systems", "lines-and-planes"]], generate: createCrossProductProblem },
];
