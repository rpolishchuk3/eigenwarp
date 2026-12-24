// Problem generators for chapter 2, linear maps and subspaces.
//
// Every generator chooses the answer first and builds the question from it,
// so the numbers stay small. js/practice/topics.js describes the result.

import {
  apply,
  areMatricesEqual,
  areVectorsEqual,
  determinant2,
  inverse2,
  isMultiple,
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
import { createUntil, pick, randomInteger, randomNonzero, randomVector } from "./random.js";

const r = String.raw;

/**
 * Returns a lower triangular matrix with ones on its diagonal. Multiplying by
 * it hides a matrix behind row operations without changing its rank.
 */
function randomLowerMatrix() {
  return [
    [1, 0, 0],
    [randomInteger(-2, 2), 1, 0],
    [randomInteger(-2, 2), randomInteger(-2, 2), 1],
  ];
}

function createImagesProblem() {
  const matrix = createUntil(
    () => [randomVector(2, -3, 3), randomVector(2, -3, 3)],
    (candidate) => determinant2(candidate) !== 0
  );
  const factor = pick([1, -1, 2]);
  const secondInput = [factor, 1];
  const firstImage = apply(matrix, [1, 0]);
  const secondImage = apply(matrix, secondInput);
  return {
    prompt: [
      r`A linear map $T$ satisfies $T(1, 0) = ${pointLatex(firstImage)}$ and $T${pointLatex(secondInput)} = ${pointLatex(secondImage)}$. Find its matrix.`,
    ],
    fields: [matrixField("$A =$")],
    solution: [matrix],
    check: ([value]) => areMatricesEqual(value, matrix),
    hint: r`You need $T(0, 1)$. Write $(0, 1)$ as a combination of the two inputs.`,
    steps: [
      r`Column 1 is $T(1, 0) = ${pointLatex(firstImage)}$.`,
      r`$(0, 1) = ${pointLatex(secondInput)} - ${factorLatex(factor)}(1, 0)$, so $T(0, 1) = ${pointLatex(secondImage)} - ${factorLatex(factor)}${pointLatex(firstImage)} = ${pointLatex(apply(matrix, [0, 1]))}$. This is column 2.`,
      r`$A = ${matrixLatex(matrix)}$`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), testVector: toSandboxVector(secondInput), layers: ["grid", "testVector"] },
  };
}

function createProductProblem() {
  const [first, second] = createUntil(
    () => [[randomVector(2, -3, 3), randomVector(2, -3, 3)], [randomVector(2, -3, 3), randomVector(2, -3, 3)]],
    ([a, b]) => !areMatricesEqual(multiply(a, b), multiply(b, a))
  );
  const product = multiply(second, first);
  return {
    prompt: [
      r`Let $A = ${matrixLatex(first)}$ and $B = ${matrixLatex(second)}$. Find the matrix of "first $A$, then $B$".`,
    ],
    fields: [matrixField("")],
    solution: [product],
    check: ([value]) => areMatricesEqual(value, product),
    hint: r`The matrix that acts first stands on the right, next to $\mathbf{x}$.`,
    steps: [
      r`First $A$, then $B$ is $B(A\mathbf{x}) = (BA)\mathbf{x}$.`,
      r`Column 1 of $BA$ is $B${pointLatex(apply(first, [1, 0]))} = ${pointLatex(apply(product, [1, 0]))}$, and column 2 is $B${pointLatex(apply(first, [0, 1]))} = ${pointLatex(apply(product, [0, 1]))}$.`,
      r`$BA = ${matrixLatex(product)}$. The other order gives $AB = ${matrixLatex(multiply(first, second))}$, which is different.`,
    ],
    sandbox: {
      mode: "compose",
      matrix: toSandboxMatrix(first),
      secondMatrix: toSandboxMatrix(second),
      order: "BA",
      layers: ["grid", "testVector"],
    },
  };
}

function createCommutingProblem() {
  const matrix = [
    [randomInteger(-3, 3), randomNonzero(-3, 3)],
    [randomNonzero(-3, 3), randomInteger(-3, 3)],
  ];
  const [factor, shift] = [pick([-2, -1, 2, 3]), randomInteger(-2, 3)];
  const other = matrix.map((row, i) => row.map((entry, j) => factor * entry + shift * Number(i === j)));
  const k = other[0][1];
  const otherLatex = r`\begin{bmatrix} ${numberLatex(other[0][0])} & k \\ ${numberLatex(other[1][0])} & ${numberLatex(other[1][1])} \end{bmatrix}`;
  return {
    prompt: [r`Find $k$ so that $A = ${matrixLatex(matrix)}$ and $B = ${otherLatex}$ commute, which means $AB = BA$.`],
    fields: [numberField("$k =$")],
    solution: [k],
    check: ([value]) => {
      const candidate = [[other[0][0], value], other[1]];
      return areMatricesEqual(multiply(matrix, candidate), multiply(candidate, matrix));
    },
    hint: r`Compare the top left entries of $AB$ and $BA$.`,
    steps: [
      r`The top left entry of $AB$ is $${factorLatex(matrix[0][0])} \cdot ${factorLatex(other[0][0])} + ${factorLatex(matrix[0][1])} \cdot ${factorLatex(other[1][0])}$.`,
      r`The top left entry of $BA$ is $${factorLatex(other[0][0])} \cdot ${factorLatex(matrix[0][0])} + k \cdot ${factorLatex(matrix[1][0])}$.`,
      r`They are equal when $${factorLatex(matrix[1][0])} \cdot k = ${numberLatex(matrix[0][1] * other[1][0])}$, so $k = ${numberLatex(k)}$.`,
      r`With this value all four entries agree. In fact $B = ${sumLatex([factor, shift], ["A", "I"])}$, and such matrices always commute with $A$.`,
    ],
    sandbox: {
      mode: "compose",
      matrix: toSandboxMatrix(matrix),
      secondMatrix: toSandboxMatrix(other),
      order: "BA",
      layers: ["grid", "testVector"],
    },
  };
}

function createInverseProblem() {
  const matrix = createUntil(
    () => [randomVector(2, -4, 4), randomVector(2, -4, 4)],
    (candidate) => [1, 2].includes(Math.abs(determinant2(candidate))) && !candidate.flat().includes(0)
  );
  const inverse = inverse2(matrix);
  const determinant = determinant2(matrix);
  const swapped = [[matrix[1][1], -matrix[0][1]], [-matrix[1][0], matrix[0][0]]];
  return {
    prompt: [r`Find the inverse of $A = ${matrixLatex(matrix)}$.`],
    fields: [matrixField("$A^{-1} =$")],
    solution: [inverse],
    check: ([value]) => areMatricesEqual(multiply(matrix, value), [[1, 0], [0, 1]]),
    hint: r`For a $2 \times 2$ matrix, swap the diagonal entries, change the sign of the other two, and divide by the determinant.`,
    steps: [
      r`$\det(A) = ${factorLatex(matrix[0][0])} \cdot ${factorLatex(matrix[1][1])} - ${factorLatex(matrix[0][1])} \cdot ${factorLatex(matrix[1][0])} = ${numberLatex(determinant)}$`,
      r`$A^{-1} = \dfrac{1}{${numberLatex(determinant)}}${matrixLatex(swapped)} = ${matrixLatex(inverse)}$`,
      r`Check by multiplying: $AA^{-1} = I$.`,
    ],
    sandbox: {
      mode: "compose",
      matrix: toSandboxMatrix(matrix),
      secondMatrix: toSandboxMatrix(inverse),
      order: "BA",
      layers: ["grid", "area", "testVector"],
    },
  };
}

function createNullSpaceProblem() {
  const row = [randomNonzero(-3, 3), randomNonzero(-3, 3)];
  const factors = [1, randomNonzero(-3, 3)];
  const matrix = factors.map((factor) => row.map((entry) => factor * entry));
  const direction = [-row[1], row[0]];
  return {
    prompt: [r`Find a nonzero vector in the null space of $A = ${matrixLatex(matrix)}$.`],
    fields: [vectorField(r`$\mathbf{v} =$`, 2)],
    solution: [direction],
    check: ([vector]) => isMultiple(vector, direction),
    hint: r`Solve $A\mathbf{v} = \mathbf{0}$. One of the two rows is redundant.`,
    steps: [
      r`Row 2 is ${numberLatex(factors[1])} times row 1, so only $${sumLatex(row, ["x", "y"])} = 0$ is left.`,
      r`$${pointLatex(direction)}$ solves it: $${factorLatex(row[0])} \cdot ${factorLatex(direction[0])} + ${factorLatex(row[1])} \cdot ${factorLatex(direction[1])} = 0$.`,
      r`Every nonzero multiple is also correct. The null space is a line, perpendicular to the row $${pointLatex(row)}$.`,
    ],
    sandbox: {
      mode: "map",
      matrix: toSandboxMatrix(matrix),
      testVector: toSandboxVector(direction),
      layers: ["grid", "testVector", "subspaces"],
    },
  };
}

function createRankProblem() {
  const columnCount = pick([3, 4]);
  const rank = randomInteger(1, 3);
  const reduced = [];
  const pivots = [0, 1, 2].slice(0, rank);
  if (columnCount === 4 && rank === 2 && Math.random() < 0.5) {
    pivots[1] = 2;
  }
  for (let rowIndex = 0; rowIndex < 3; rowIndex++) {
    const row = Array.from({ length: columnCount }, (_entry, column) => {
      if (rowIndex >= rank || column < pivots[rowIndex]) {
        return 0;
      }
      if (pivots.includes(column)) {
        return Number(column === pivots[rowIndex]);
      }
      return randomNonzero(-2, 3);
    });
    reduced.push(row);
  }
  const matrix = multiply(randomLowerMatrix(), reduced);
  return {
    prompt: [r`Find the rank and the nullity of $A$.`],
    formula: "A = " + matrixLatex(matrix),
    fields: [numberField("rank ="), numberField("nullity =")],
    solution: [rank, columnCount - rank],
    check: (values) => areVectorsEqual(values, [rank, columnCount - rank]),
    hint: r`Row reduce and count pivots. The nullity is the number of columns without a pivot.`,
    steps: [
      r`The reduced form of $A$ is $${matrixLatex(reduced)}$.`,
      r`Number of pivots: ${rank}. So the rank is ${rank}.`,
      r`There are ${columnCount} columns, so the nullity is $${columnCount} - ${rank} = ${columnCount - rank}$.`,
    ],
    sandbox: null,
  };
}

export const CHAPTER_2_TOPICS = [
  { id: "matrix-from-images", title: "Find the matrix of a map", places: [["transformations", "linear-maps"]], generate: createImagesProblem },
  { id: "composition", title: "Compose two maps", places: [["transformations", "composition"]], generate: createProductProblem },
  { id: "commuting-matrices", title: "Make two matrices commute", places: [["transformations", "composition"]], generate: createCommutingProblem },
  { id: "inverse", title: "Invert a matrix", places: [["transformations", "inverses"]], generate: createInverseProblem },
  { id: "null-space", title: "Find a null space vector", places: [["transformations", "four-subspaces"]], generate: createNullSpaceProblem },
  { id: "rank-nullity", title: "Rank and nullity", places: [["transformations", "rank-nullity"]], generate: createRankProblem },
];
