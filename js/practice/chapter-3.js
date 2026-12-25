// Problem generators for chapter 3, determinants.
//
// Every generator chooses the answer first and builds the question from it,
// so the numbers stay small. js/practice/topics.js describes the result.

import { cross, determinant2, dot, isEqual, multiply } from "../math/rows.js";
import {
  choiceField,
  factorLatex,
  matrixLatex,
  numberField,
  numberLatex,
  sumLatex,
  toSandboxMatrix,
} from "./format.js";
import {
  createUntil,
  pick,
  randomInteger,
  randomLowerMatrix,
  randomNonzero,
  randomVector,
  shuffle,
} from "./random.js";

const r = String.raw;

function createAreaProblem() {
  const matrix = createUntil(
    () => [randomVector(2, -3, 3), randomVector(2, -3, 3)],
    (candidate) => Math.abs(determinant2(candidate)) > 1
  );
  const determinant = determinant2(matrix);
  const area = randomInteger(2, 6);
  const newArea = Math.abs(determinant) * area;
  const isFlipped = determinant < 0;
  let conclusion = "The determinant is positive, so the shape is not flipped over.";
  if (isFlipped) {
    conclusion = "The determinant is negative, so the shape is flipped over.";
  }
  return {
    prompt: [r`A shape has area ${area}. The matrix $A = ${matrixLatex(matrix)}$ acts on it. What is the new area, and is the shape flipped over?`],
    fields: [numberField("New area ="), choiceField("The shape is", ["flipped over", "not flipped over"])],
    solution: [newArea, Number(!isFlipped)],
    mistakes: [
      { values: [-newArea, Number(!isFlipped)], text: "An area is never negative. The sign only tells you about the flip." },
      { values: [newArea, Number(isFlipped)], text: "The area is right. A negative determinant means that the shape is flipped over." },
    ],
    check: ([value, choice]) => isEqual(value, newArea) && choice === Number(!isFlipped),
    hint: r`The size of $\det(A)$ scales areas. Its sign tells you about flipping.`,
    steps: [
      r`$\det(A) = ${factorLatex(matrix[0][0])} \cdot ${factorLatex(matrix[1][1])} - ${factorLatex(matrix[0][1])} \cdot ${factorLatex(matrix[1][0])} = ${numberLatex(determinant)}$`,
      r`The new area is $|${numberLatex(determinant)}| \cdot ${area} = ${newArea}$.`,
      conclusion,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "area"] },
  };
}

function createLargeDeterminantProblem() {
  const diagonal = [pick([1, 2, -1]), pick([1, -1, 3]), randomNonzero(-3, 3)];
  const upper = [
    [diagonal[0], randomInteger(-2, 2), randomInteger(-2, 2)],
    [0, diagonal[1], randomInteger(-2, 2)],
    [0, 0, diagonal[2]],
  ];
  let matrix = multiply(randomLowerMatrix(), upper);
  const isSwapped = Math.random() < 0.5;
  let determinant = diagonal[0] * diagonal[1] * diagonal[2];
  if (isSwapped) {
    matrix = [matrix[1], matrix[0], matrix[2]];
    determinant = -determinant;
  }
  const steps = [];
  if (isSwapped) {
    steps.push(r`Swap rows 1 and 2. This changes the sign once.`);
  }
  steps.push(
    r`Clear below the pivots by adding multiples of rows. This changes nothing and gives $${matrixLatex(upper)}$.`,
    r`The determinant of this triangular matrix is $${diagonal.map(factorLatex).join(r` \cdot `)} = ${numberLatex(diagonal[0] * diagonal[1] * diagonal[2])}$.`,
    r`So $\det(A) = ${numberLatex(determinant)}$.`
  );
  return {
    prompt: [r`Compute the determinant.`],
    formula: "A = " + matrixLatex(matrix),
    fields: [numberField(r`$\det(A) =$`)],
    solution: [determinant],
    mistakes: [{ values: [-determinant], text: "The size is right. Count the row swaps again, because each one changes the sign." }],
    check: ([value]) => isEqual(value, dot(matrix[0], cross(matrix[1], matrix[2]))),
    hint: r`Row reduce to a triangular matrix and keep track of swaps.`,
    steps: steps,
    sandbox: null,
  };
}

function createRowOperationProblem() {
  const start = randomNonzero(-5, 5);
  const factor = pick([-3, -2, 2, 3, 4]);
  const operations = [
    { text: "swap rows 1 and 3", change: -1, reason: "the swap changes the sign" },
    { text: "multiply row 2 by $" + numberLatex(factor) + "$", change: factor, reason: "scaling a row by $" + numberLatex(factor) + "$ scales the determinant by $" + numberLatex(factor) + "$" },
    { text: "add $" + numberLatex(randomNonzero(2, 5)) + "$ times row 1 to row 2", change: 1, reason: "adding a multiple of a row changes nothing" },
  ];
  if (Math.random() < 0.5) {
    operations.push({ text: "swap rows 2 and 3", change: -1, reason: "the second swap changes the sign back" });
  }
  const answer = operations.reduce((value, operation) => value * operation.change, start);
  return {
    prompt: [
      r`$A$ is a $3 \times 3$ matrix with $\det(A) = ${numberLatex(start)}$. You ${operations.map((operation) => operation.text).join(", then ")}. What is the determinant now?`,
    ],
    fields: [numberField("Determinant =")],
    solution: [answer],
    mistakes: [{ values: [-answer], text: "The size is right. Each swap changes the sign once." }],
    check: ([value]) => isEqual(value, answer),
    hint: r`Only swaps and scaling change the determinant.`,
    steps: [
      "Step by step: " + operations.map((operation) => operation.reason).join(", ") + ".",
      r`$${[start, ...operations.map((operation) => operation.change)].map(factorLatex).join(r` \cdot `)} = ${numberLatex(answer)}$`,
    ],
    sandbox: null,
  };
}

function createDeterminantRulesProblem() {
  const size = pick([2, 3]);
  const first = randomNonzero(-4, 4);
  const second = pick([-4, -3, -2, 2, 3, 4]);
  const factor = pick([-2, 2, 3]);
  const answer = (Math.pow(factor, size) * first) / second;
  return {
    prompt: [
      r`$A$ and $B$ are $${size} \times ${size}$ matrices with $\det(A) = ${numberLatex(first)}$ and $\det(B) = ${numberLatex(second)}$. Compute $\det(${numberLatex(factor)}A^TB^{-1})$.`,
    ],
    fields: [numberField("Determinant =")],
    solution: [answer],
    mistakes: [
      { values: [(factor * first) / second], text: "The number in front scales every row, not only one." },
      { values: [Math.pow(factor, size) * first * second], text: r`$\det(B^{-1})$ is $1 / \det(B)$, so you have to divide by $\det(B)$.` },
    ],
    check: ([value]) => isEqual(value, answer),
    hint: r`The number in front multiplies every one of the ${size} rows.`,
    steps: [
      r`$\det(A^T) = \det(A) = ${numberLatex(first)}$ and $\det(B^{-1}) = \dfrac{1}{\det(B)} = ${numberLatex(1 / second)}$.`,
      r`The factor $${numberLatex(factor)}$ scales ${size} rows, so it contributes $${factorLatex(factor)}^${size} = ${numberLatex(Math.pow(factor, size))}$.`,
      r`Together: $${factorLatex(Math.pow(factor, size))} \cdot ${factorLatex(first)} \cdot ${factorLatex(1 / second)} = ${numberLatex(answer)}$.`,
    ],
    sandbox: null,
  };
}

function createSingularProblem() {
  const k = randomNonzero(-4, 4);
  const c = randomNonzero(-3, 3);
  const [a, d] = createUntil(
    () => [randomNonzero(-6, 6), randomNonzero(-6, 6)],
    ([first, second]) => first * second === k * c
  );
  return {
    prompt: [r`For which $k$ is $A = \begin{bmatrix} ${numberLatex(a)} & k \\ ${numberLatex(c)} & ${numberLatex(d)} \end{bmatrix}$ not invertible?`],
    fields: [numberField("$k =$")],
    solution: [k],
    check: ([value]) => isEqual(a * d - value * c, 0),
    hint: r`A square matrix is not invertible exactly when its determinant is 0.`,
    steps: [
      r`$\det(A) = ${factorLatex(a)} \cdot ${factorLatex(d)} - ${factorLatex(c)} \cdot k = ${sumLatex([a * d, -c], ["", "k"])}$`,
      r`This is 0 for $k = ${numberLatex(k)}$. Then the columns lie on one line.`,
    ],
    sandbox: { mode: "map", matrix: { a: a, b: k, c: c, d: d }, layers: ["grid", "area", "subspaces"] },
  };
}

function createParityProblem() {
  const size = pick([4, 5]);
  const numbers = Array.from({ length: size }, (_entry, index) => index + 1);
  const permutation = createUntil(
    () => shuffle(numbers),
    (candidate) => candidate.some((entry, index) => entry !== index + 1)
  );
  const inversions = [];
  for (let first = 0; first < size; first++) {
    for (let second = first + 1; second < size; second++) {
      if (permutation[first] > permutation[second]) {
        inversions.push("(" + permutation[first] + ", " + permutation[second] + ")");
      }
    }
  }
  const isOdd = inversions.length % 2 === 1;
  let conclusion = r`This is an even number, so $\sigma$ is even and $\mathrm{sgn}(\sigma) = 1$.`;
  if (isOdd) {
    conclusion = r`This is an odd number, so $\sigma$ is odd and $\mathrm{sgn}(\sigma) = -1$.`;
  }
  return {
    prompt: [r`The permutation $\sigma$ sends $${numbers.join(", ")}$ to $${permutation.join(", ")}$ in this order. Is it even or odd?`],
    fields: [choiceField("", ["Even", "Odd"])],
    solution: [Number(isOdd)],
    check: ([choice]) => choice === Number(isOdd),
    hint: r`Count the pairs in the bottom row where the larger number comes first.`,
    steps: [
      r`Inversions: $${inversions.join(r`,\; `)}$. Their number is ${inversions.length}.`,
      conclusion,
    ],
    sandbox: null,
  };
}

export const CHAPTER_3_TOPICS = [
  { id: "area-scaling", title: "Area and orientation", places: [["determinants", "signed-area"]], generate: createAreaProblem },
  { id: "singular-parameter", title: "When is the matrix singular?", places: [["determinants", "signed-area"]], generate: createSingularProblem },
  { id: "determinant-3x3", title: "A 3 × 3 determinant", places: [["determinants", "row-operations"]], generate: createLargeDeterminantProblem },
  { id: "row-operation-effects", title: "Effect of row operations", places: [["determinants", "row-operations"]], generate: createRowOperationProblem },
  { id: "determinant-rules", title: "Determinant rules", places: [["determinants", "multiplicativity"]], generate: createDeterminantRulesProblem },
  { id: "permutation-parity", title: "Even or odd permutation", places: [["determinants", "permutations"]], generate: createParityProblem },
];
