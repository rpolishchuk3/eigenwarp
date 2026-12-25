// Problem generators for chapter 7, symmetric matrices and the SVD.
//
// Every generator chooses the answer first and builds the question from it,
// so the numbers stay small. js/practice/topics.js describes the result.

import { areMatricesEqual, areVectorsEqual, determinant2, dot, multiply, transpose } from "../math/rows.js";
import {
  choiceField,
  matrixField,
  matrixLatex,
  numberField,
  numberLatex,
  pointLatex,
  sumLatex,
  toSandboxMatrix,
} from "./format.js";
import { createUntil, pick, randomInteger, randomNonzero, shuffle } from "./random.js";
import { diagonalMatrix, isDiagonal } from "./two-by-two.js";

const r = String.raw;

const IDENTITY = [[1, 0], [0, 1]];

function createOrthogonalDiagonalizationProblem() {
  // (3, 4) has length 5, so all entries of Q are simple fractions.
  const [c, s] = pick([[3 / 5, 4 / 5], [4 / 5, 3 / 5], [3 / 5, -4 / 5], [4 / 5, -3 / 5]]);
  const rotation = [[c, -s], [s, c]];
  const second = randomInteger(-5, 5);
  const first = second + 25 * pick([1, -1]);
  const diagonal = diagonalMatrix(first, second);
  const matrix = multiply(multiply(rotation, diagonal), transpose(rotation)).map((row) => row.map(Math.round));
  return {
    prompt: [
      r`Find an orthogonal $Q$ and a diagonal $D$ with $A = QDQ^T$ for $A = ${matrixLatex(matrix)}$. Every correct pair counts.`,
    ],
    fields: [matrixField("$Q =$"), matrixField("$D =$")],
    solution: [rotation, diagonal],
    check: ([q, d]) =>
      isDiagonal(d) &&
      areMatricesEqual(multiply(transpose(q), q), IDENTITY) &&
      areMatricesEqual(multiply(matrix, q), multiply(q, d)),
    hint: r`Find the eigenvectors first. Then divide each one by its length, so that the columns of $Q$ have length 1.`,
    steps: [
      r`The trace is $${numberLatex(first + second)}$ and the determinant is $${numberLatex(first * second)}$, so the eigenvalues are $${numberLatex(first)}$ and $${numberLatex(second)}$.`,
      r`Eigenvectors are $${pointLatex([5 * c, 5 * s].map(Math.round))}$ and $${pointLatex([-5 * s, 5 * c].map(Math.round))}$. They are perpendicular, and both have length 5.`,
      r`So $Q = ${matrixLatex(rotation)}$ and $D = ${matrixLatex(diagonal)}$.`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "eigenvectors"] },
  };
}

function createFormMatrixProblem() {
  const [a, b, c] = [randomNonzero(-4, 4), randomNonzero(-7, 7), randomNonzero(-4, 4)];
  const matrix = [[a, b / 2], [b / 2, c]];
  return {
    prompt: [r`Find the symmetric matrix $A$ with $\mathbf{x}^TA\mathbf{x} = ${sumLatex([a, b, c], ["x^2", "xy", "y^2"])}$.`],
    fields: [matrixField("$A =$")],
    solution: [matrix],
    mistakes: [{ values: [[[a, b], [b, c]]], text: r`The factor of $xy$ is shared by two entries, so each gets half of it.` }],
    check: ([value]) => areMatricesEqual(value, matrix),
    hint: r`The $xy$ term is shared equally between the two entries off the diagonal.`,
    steps: [
      r`The factors of $x^2$ and $y^2$ go on the diagonal.`,
      r`The factor $${numberLatex(b)}$ of $xy$ is split in half: $${numberLatex(b)} / 2 = ${numberLatex(b / 2)}$.`,
      r`$A = ${matrixLatex(matrix)}$`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "eigenvectors", "circle"] },
  };
}

function createDefinitenessProblem() {
  const options = ["Positive definite", "Negative definite", "Indefinite", "Semidefinite, not definite"];
  const kind = randomInteger(0, 3);
  const matrix = createUntil(
    () => {
      const [a, b, c] = [randomNonzero(-5, 5), randomNonzero(-4, 4), randomNonzero(-5, 5)];
      return [[a, b], [b, c]];
    },
    (candidate) => {
      const determinant = determinant2(candidate);
      const tests = [determinant > 0 && candidate[0][0] > 0, determinant > 0 && candidate[0][0] < 0, determinant < 0, determinant === 0];
      return tests[kind];
    }
  );
  const determinant = determinant2(matrix);
  const reasons = [
    r`It is positive, so both eigenvalues have the same sign. The top left entry is positive, so both are positive.`,
    r`It is positive, so both eigenvalues have the same sign. The top left entry is negative, so both are negative.`,
    r`It is negative, so the eigenvalues have different signs. The graph is a saddle.`,
    r`It is 0, so one eigenvalue is 0. The form is 0 along a whole line, but it never changes sign.`,
  ];
  return {
    prompt: [r`Classify the quadratic form $q(x, y) = ${sumLatex([matrix[0][0], 2 * matrix[0][1], matrix[1][1]], ["x^2", "xy", "y^2"])}$.`],
    fields: [choiceField("", options)],
    solution: [kind],
    check: ([choice]) => choice === kind,
    hint: r`Write down the symmetric matrix. The signs of its eigenvalues follow from its determinant and its top left entry.`,
    steps: [r`$A = ${matrixLatex(matrix)}$ has determinant $${numberLatex(determinant)}$.`, reasons[kind]],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "eigenvectors", "circle"] },
  };
}

function createHermitianProblem() {
  const [a, b, c, d] = [randomNonzero(-3, 4), randomNonzero(-3, 3), randomInteger(1, 3), randomNonzero(-3, 4)];
  const plus = sumLatex([b, c], ["", "i"]);
  const minus = sumLatex([b, -c], ["", "i"]);
  const createOption = (entries) => r`$\begin{bmatrix} ${entries[0]} & ${entries[1]} \\ ${entries[2]} & ${entries[3]} \end{bmatrix}$`;
  const correct = createOption([numberLatex(a), plus, minus, numberLatex(d)]);
  const options = shuffle([
    correct,
    createOption([numberLatex(a), plus, plus, numberLatex(d)]),
    createOption([sumLatex([a], ["i"]), plus, minus, numberLatex(d)]),
    createOption([numberLatex(a), plus, sumLatex([-b, c], ["", "i"]), numberLatex(d)]),
  ]);
  const answer = options.indexOf(correct);
  return {
    prompt: ["Which matrix is Hermitian?"],
    fields: [choiceField("", options)],
    solution: [answer],
    check: ([choice]) => choice === answer,
    hint: r`$A^* = A$ means that you transpose and conjugate.`,
    steps: [
      r`The diagonal entries must equal their own conjugates, so they are real.`,
      r`The entries off the diagonal must be conjugates of each other. The conjugate of $${plus}$ is $${minus}$.`,
      "Only " + correct + " passes both tests.",
    ],
    sandbox: null,
  };
}

function createSingularValueProblem() {
  const [p, q] = createUntil(
    () => [randomInteger(1, 3), randomInteger(1, 3)],
    ([first, second]) => first !== second
  );
  const matrix = [[3 * p, -4 * q], [4 * p, 3 * q]];
  const values = [5 * Math.max(p, q), 5 * Math.min(p, q)];
  const gram = multiply(transpose(matrix), matrix);
  return {
    prompt: [r`Find the singular values of $A = ${matrixLatex(matrix)}$, the larger one first.`],
    fields: [numberField(r`$\sigma_1 =$`), numberField(r`$\sigma_2 =$`)],
    solution: values,
    mistakes: [
      { values: [values[0] * values[0], values[1] * values[1]], text: r`These are the eigenvalues of $A^TA$. Take the square roots.` },
      { values: [values[1], values[0]], text: "Both numbers are right. The larger one comes first." },
    ],
    check: (answer) => areVectorsEqual(answer, values),
    hint: r`They are the square roots of the eigenvalues of $A^TA$.`,
    steps: [
      r`$A^TA = ${matrixLatex(gram)}$. This is already diagonal, because the columns of $A$ are perpendicular.`,
      r`Its eigenvalues are $${values[0] * values[0]}$ and $${values[1] * values[1]}$, so $\sigma_1 = ${values[0]}$ and $\sigma_2 = ${values[1]}$.`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "circle"] },
  };
}

function createRankOneSvdProblem() {
  const left = pick([[3, 4], [4, 3], [4, -3], [0, 2]]);
  const right = pick([[3, 4], [4, -3], [1, 0], [0, 2], [4, 3]]);
  const matrix = left.map((entry) => right.map((other) => entry * other));
  const [leftLength, rightLength] = [left, right].map((vector) => Math.sqrt(dot(vector, vector)));
  return {
    prompt: [
      r`$A = \mathbf{u}\mathbf{v}^T$ with $\mathbf{u} = ${pointLatex(left)}$ and $\mathbf{v} = ${pointLatex(right)}$. What are its rank and its largest singular value?`,
    ],
    fields: [numberField("Rank ="), numberField(r`$\sigma_1 =$`)],
    solution: [1, leftLength * rightLength],
    check: (values) => areVectorsEqual(values, [1, leftLength * rightLength]),
    hint: r`Where does $A$ send the unit vector in the direction of $\mathbf{v}$?`,
    steps: [
      r`Every column of $A$ is a multiple of $\mathbf{u}$, so the rank is 1.`,
      r`$A\dfrac{\mathbf{v}}{|\mathbf{v}|} = \mathbf{u}\dfrac{\mathbf{v}^T\mathbf{v}}{|\mathbf{v}|} = |\mathbf{v}|\mathbf{u}$, and this has length $|\mathbf{u}||\mathbf{v}|$.`,
      r`So $\sigma_1 = ${leftLength} \cdot ${rightLength} = ${leftLength * rightLength}$, and the other singular value is 0.`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "circle", "subspaces"] },
  };
}

export const CHAPTER_7_TOPICS = [
  { id: "orthogonal-diagonalization", title: "Diagonalize a symmetric matrix", places: [["svd", "spectral-theorem"]], generate: createOrthogonalDiagonalizationProblem },
  { id: "form-matrix", title: "Matrix of a quadratic form", places: [["svd", "quadratic-forms"]], generate: createFormMatrixProblem },
  { id: "definiteness", title: "Classify a quadratic form", places: [["svd", "quadratic-forms"]], generate: createDefinitenessProblem },
  { id: "hermitian", title: "Spot the Hermitian matrix", places: [["svd", "complex-inner-products"]], generate: createHermitianProblem },
  { id: "singular-values", title: "Singular values", places: [["svd", "singular-values"]], generate: createSingularValueProblem },
  { id: "rank-one-svd", title: "Singular values at rank 1", places: [["svd", "singular-values"]], generate: createRankOneSvdProblem },
];
