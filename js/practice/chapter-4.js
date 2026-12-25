// Problem generators for chapter 4, vector spaces and coordinates.
//
// Every generator chooses the answer first and builds the question from it,
// so the numbers stay small. js/practice/topics.js describes the result.

import {
  apply,
  areMatricesEqual,
  areVectorsEqual,
  determinant2,
  getColumn,
  inverse2,
  isEqual,
  multiply,
} from "../math/rows.js";
import {
  factorLatex,
  matrixField,
  matrixLatex,
  numberField,
  numberLatex,
  pointLatex,
  sumLatex,
  toSandboxMatrix,
  toSandboxVector,
  vectorField,
} from "./format.js";
import { createUntil, pick, randomInteger, randomNonzero, randomUnimodular, randomVector } from "./random.js";
import { columnsLatex, conjugate } from "./two-by-two.js";

const r = String.raw;

const IDENTITY = [[1, 0], [0, 1]];

function createDimensionProblem() {
  const n = randomInteger(2, 4);
  const m = randomInteger(2, 4);
  const spaces = [
    { name: r`polynomials of degree at most ${n}`, answer: n + 1, why: r`$1, x, \dots, x^${n}$ is a basis, and the constant 1 counts too.` },
    { name: r`polynomials $p$ of degree at most ${n} with $p(0) = 0$`, answer: n, why: r`The constant term must be 0, so $x, \dots, x^${n}$ is a basis.` },
    { name: r`$${m} \times ${n}$ matrices`, answer: m * n, why: r`There is one free entry for each of the $${m} \cdot ${n}$ places.` },
    { name: r`symmetric $${n} \times ${n}$ matrices`, answer: (n * (n + 1)) / 2, why: r`You choose the ${n} diagonal entries and the $${(n * (n - 1)) / 2}$ entries above the diagonal.` },
    { name: r`$${n} \times ${n}$ matrices with trace 0`, answer: n * n - 1, why: r`The trace is one linear condition on $${n * n}$ entries.` },
    { name: r`upper triangular $${n} \times ${n}$ matrices`, answer: (n * (n + 1)) / 2, why: r`The entries on and above the diagonal are free.` },
    { name: r`$${n} \times ${n}$ matrices with $A^T = -A$`, answer: (n * (n - 1)) / 2, why: r`The diagonal must be 0, and the entries above it decide the ones below.` },
  ];
  const space = pick(spaces);
  return {
    prompt: ["What is the dimension of the real vector space of all " + space.name + "?"],
    fields: [numberField("Dimension =")],
    solution: [space.answer],
    check: ([value]) => isEqual(value, space.answer),
    hint: "Count how many numbers you can choose freely.",
    steps: [space.why, "So the dimension is " + space.answer + "."],
    sandbox: null,
  };
}

function createCoordinatesProblem() {
  const basis = randomUnimodular();
  const coordinates = [randomNonzero(-4, 4), randomNonzero(-4, 4)];
  const vector = apply(basis, coordinates);
  return {
    prompt: [
      r`Let $\mathcal{B}$ be the basis $${columnsLatex(basis, [r`\mathbf{b}_1`, r`\mathbf{b}_2`])}$. Find the coordinates of $\mathbf{v} = ${pointLatex(vector)}$ in $\mathcal{B}$.`,
    ],
    fields: [vectorField(r`$[\mathbf{v}]_{\mathcal{B}} =$`, 2)],
    solution: [coordinates],
    mistakes: [{ values: [apply(basis, vector)], text: r`This is $P\mathbf{v}$. To get coordinates, solve $P[\mathbf{v}]_{\mathcal{B}} = \mathbf{v}$.` }],
    check: ([value]) => areVectorsEqual(apply(basis, value), vector),
    hint: r`Solve $P[\mathbf{v}]_{\mathcal{B}} = \mathbf{v}$, where the columns of $P$ are the basis vectors.`,
    steps: [
      r`$P = ${matrixLatex(basis)}$ has determinant $${numberLatex(determinant2(basis))}$, so $P^{-1} = ${matrixLatex(inverse2(basis))}$.`,
      r`$[\mathbf{v}]_{\mathcal{B}} = P^{-1}\mathbf{v} = ${pointLatex(coordinates)}$`,
      r`Check: $${factorLatex(coordinates[0])}\mathbf{b}_1 + ${factorLatex(coordinates[1])}\mathbf{b}_2 = ${pointLatex(vector)}$.`,
    ],
    sandbox: { mode: "basis", matrix: toSandboxMatrix(IDENTITY), basis: toSandboxMatrix(basis), testVector: toSandboxVector(vector), layers: ["grid"] },
  };
}

function createPolynomialCoordinatesProblem() {
  const basis = randomUnimodular();
  const coordinates = [randomNonzero(-3, 3), randomNonzero(-3, 3)];
  const polynomial = apply(basis, coordinates);
  const symbols = ["", "x"];
  const [first, second] = [getColumn(basis, 0), getColumn(basis, 1)];
  return {
    prompt: [
      r`Find the coordinates of $q(x) = ${sumLatex(polynomial, symbols)}$ in the basis $p_1(x) = ${sumLatex(first, symbols)}$, $p_2(x) = ${sumLatex(second, symbols)}$.`,
    ],
    fields: [vectorField(r`$[q]_{\mathcal{B}} =$`, 2)],
    solution: [coordinates],
    check: ([value]) => areVectorsEqual(apply(basis, value), polynomial),
    hint: r`Translate everything to coordinates in the basis $1, x$ first. Then it is a question about vectors in $\mathbb{R}^2$.`,
    steps: [
      r`In the basis $1, x$ the polynomials are $p_1 \to ${pointLatex(first)}$, $p_2 \to ${pointLatex(second)}$ and $q \to ${pointLatex(polynomial)}$.`,
      r`Solve $${matrixLatex(basis)}\mathbf{c} = ${matrixLatex(polynomial.map((entry) => [entry]))}$. The solution is $\mathbf{c} = ${pointLatex(coordinates)}$.`,
      r`Check: $q = ${sumLatex(coordinates, ["p_1", "p_2"])}$.`,
    ],
    sandbox: { mode: "basis", matrix: toSandboxMatrix(IDENTITY), basis: toSandboxMatrix(basis), testVector: toSandboxVector(polynomial), layers: ["grid"] },
  };
}

function createChangeMatrixProblem() {
  const [oldBasis, newBasis] = createUntil(
    () => [randomUnimodular(), randomUnimodular()],
    ([first, second]) => !areMatricesEqual(first, second)
  );
  const answer = multiply(inverse2(newBasis), oldBasis);
  return {
    prompt: [
      r`$\mathcal{B}$ has the vectors $${columnsLatex(oldBasis, [r`\mathbf{b}_1`, r`\mathbf{b}_2`])}$ and $\mathcal{C}$ has $${columnsLatex(newBasis, [r`\mathbf{c}_1`, r`\mathbf{c}_2`])}$. Find the change of basis matrix $P_{\mathcal{C} \leftarrow \mathcal{B}}$.`,
    ],
    fields: [matrixField(r`$P_{\mathcal{C} \leftarrow \mathcal{B}} =$`)],
    solution: [answer],
    mistakes: [{ values: [inverse2(answer)], text: r`This matrix goes the other way, from $\mathcal{C}$ to $\mathcal{B}$.` }],
    check: ([value]) => areMatricesEqual(multiply(newBasis, value), oldBasis),
    hint: r`Column $j$ holds the $\mathcal{C}$ coordinates of $\mathbf{b}_j$.`,
    steps: [
      r`$P_{\mathcal{C} \leftarrow \mathcal{B}} = P_{\mathcal{C}}^{-1}P_{\mathcal{B}}$ with $P_{\mathcal{C}} = ${matrixLatex(newBasis)}$ and $P_{\mathcal{B}} = ${matrixLatex(oldBasis)}$.`,
      r`$P_{\mathcal{C}}^{-1} = ${matrixLatex(inverse2(newBasis))}$`,
      r`The product is $${matrixLatex(answer)}$.`,
    ],
    sandbox: {
      mode: "basis",
      matrix: toSandboxMatrix(IDENTITY),
      basis: toSandboxMatrix(newBasis),
      testVector: toSandboxVector(getColumn(oldBasis, 0)),
      layers: ["grid"],
    },
  };
}

function createOperatorProblem() {
  const basis = randomUnimodular();
  const inner = [randomVector(2, -2, 2), randomVector(2, -2, 2)];
  const matrix = conjugate(basis, inner);
  return {
    prompt: [
      r`$T(\mathbf{x}) = A\mathbf{x}$ with $A = ${matrixLatex(matrix)}$. Find the matrix of $T$ in the basis $${columnsLatex(basis, [r`\mathbf{b}_1`, r`\mathbf{b}_2`])}$.`,
    ],
    fields: [matrixField(r`$[T]_{\mathcal{B}} =$`)],
    solution: [inner],
    mistakes: [{ values: [multiply(multiply(basis, matrix), inverse2(basis))], text: r`This is $PAP^{-1}$. The order here is $P^{-1}AP$.` }],
    check: ([value]) => areMatricesEqual(multiply(basis, value), multiply(matrix, basis)),
    hint: r`$[T]_{\mathcal{B}} = P^{-1}AP$, where the columns of $P$ are the basis vectors.`,
    steps: [
      r`$AP = ${matrixLatex(matrix)}${matrixLatex(basis)} = ${matrixLatex(multiply(matrix, basis))}$`,
      r`$P^{-1} = ${matrixLatex(inverse2(basis))}$`,
      r`$P^{-1}AP = ${matrixLatex(inner)}$`,
    ],
    sandbox: { mode: "basis", matrix: toSandboxMatrix(matrix), basis: toSandboxMatrix(basis), testVector: { x: 2, y: 1 }, layers: ["grid"] },
  };
}

function createSumDimensionProblem() {
  const [first, second] = [randomInteger(2, 5), randomInteger(2, 5)];
  const common = randomInteger(0, Math.min(first, second) - 1);
  const total = first + second - common;
  const whole = total + randomInteger(0, 3);
  const quotient = whole - first;
  return {
    prompt: [
      r`$U$ and $W$ are subspaces of $V$ with $\dim V = ${whole}$, $\dim U = ${first}$, $\dim W = ${second}$ and $\dim(U \cap W) = ${common}$. Find $\dim(U + W)$ and $\dim(V / U)$.`,
    ],
    fields: [numberField(r`$\dim(U + W) =$`), numberField(r`$\dim(V / U) =$`)],
    solution: [total, quotient],
    mistakes: [{ values: [first + second, quotient], text: "The intersection was counted twice." }],
    check: (values) => areVectorsEqual(values, [total, quotient]),
    hint: r`Adding $\dim U$ and $\dim W$ counts the intersection twice.`,
    steps: [
      r`$\dim(U + W) = \dim U + \dim W - \dim(U \cap W) = ${first} + ${second} - ${common} = ${total}$`,
      r`$\dim(V / U) = \dim V - \dim U = ${whole} - ${first} = ${quotient}$`,
      r`The sum $U + W$ is direct only when $\dim(U \cap W) = 0$.`,
    ],
    sandbox: null,
  };
}

export const CHAPTER_4_TOPICS = [
  { id: "dimension", title: "Dimension of a space", places: [["vector-spaces", "bases"]], generate: createDimensionProblem },
  { id: "coordinates", title: "Coordinates in a new basis", places: [["vector-spaces", "coordinates"]], generate: createCoordinatesProblem },
  { id: "polynomial-coordinates", title: "Coordinates of a polynomial", places: [["vector-spaces", "coordinates"]], generate: createPolynomialCoordinatesProblem },
  { id: "change-of-basis-matrix", title: "Change of basis matrix", places: [["vector-spaces", "change-of-basis"]], generate: createChangeMatrixProblem },
  { id: "operator-matrix", title: "A map in a new basis", places: [["vector-spaces", "change-of-basis"]], generate: createOperatorProblem },
  { id: "sums-and-quotients", title: "Dimensions of sums and quotients", places: [["vector-spaces", "direct-sums"]], generate: createSumDimensionProblem },
];
