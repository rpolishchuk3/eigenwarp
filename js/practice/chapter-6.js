// Problem generators for chapter 6, eigenvalues and canonical forms.
//
// Every generator chooses the answer first and builds the question from it,
// so the numbers stay small. js/practice/topics.js describes the result.

import {
  apply,
  areMatricesEqual,
  areVectorsEqual,
  determinant2,
  findLargestEntry,
  getColumn,
  inverse2,
  isEqual,
  isZeroVector,
  multiply,
} from "../math/rows.js";
import {
  choiceField,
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
import {
  createUntil,
  pick,
  randomInteger,
  randomNonzero,
  randomUnimodular,
  randomVector,
  shuffle,
} from "./random.js";
import { conjugate, diagonalMatrix, isDiagonal } from "./two-by-two.js";

const r = String.raw;

/**
 * Returns a matrix with small whole entries, together with the P and D it was
 * built from. The values can be chosen from the list, and they are different.
 */
function createDiagonalizable(values, largestEntry) {
  return createUntil(
    () => {
      const [first, second] = shuffle(values);
      const basis = randomUnimodular();
      const diagonal = diagonalMatrix(first, second);
      return { basis: basis, diagonal: diagonal, values: [first, second], matrix: conjugate(basis, diagonal) };
    },
    ({ matrix }) => findLargestEntry(matrix) <= largestEntry && !(matrix[0][1] === 0 && matrix[1][0] === 0)
  );
}

function createEigenvalueProblem() {
  const { matrix, values } = createDiagonalizable([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5], 12);
  const [trace, determinant] = [values[0] + values[1], values[0] * values[1]];
  return {
    prompt: [r`Find both eigenvalues of $A = ${matrixLatex(matrix)}$. The order does not matter.`],
    fields: [numberField(r`$\lambda_1 =$`), numberField(r`$\lambda_2 =$`)],
    solution: values,
    mistakes: [
      { values: [-values[0], -values[1]], text: r`Both signs are reversed. The middle term is $-\mathrm{tr}(A)\lambda$.` },
      { values: [matrix[0][0], matrix[1][1]], text: "The diagonal entries are the eigenvalues only for a triangular matrix." },
    ],
    check: ([first, second]) => isEqual(first + second, trace) && isEqual(first * second, determinant),
    hint: r`For a $2 \times 2$ matrix, the characteristic polynomial is $\lambda^2 - \mathrm{tr}(A)\lambda + \det(A)$.`,
    steps: [
      r`$\mathrm{tr}(A) = ${numberLatex(trace)}$ and $\det(A) = ${numberLatex(determinant)}$, so solve $${sumLatex([1, -trace, determinant], [r`\lambda^2`, r`\lambda`, ""])} = 0$.`,
      r`The roots are $\lambda = ${numberLatex(values[0])}$ and $\lambda = ${numberLatex(values[1])}$. Their sum is the trace, and their product is the determinant.`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "eigenvectors", "testVector"] },
  };
}

function createEigenvectorProblem() {
  const { matrix, basis, values } = createDiagonalizable([-3, -2, -1, 1, 2, 3, 4], 12);
  const position = randomInteger(0, 1);
  const value = values[position];
  const vector = getColumn(basis, position);
  const shifted = [
    [matrix[0][0] - value, matrix[0][1]],
    [matrix[1][0], matrix[1][1] - value],
  ];
  return {
    prompt: [r`$\lambda = ${numberLatex(value)}$ is an eigenvalue of $A = ${matrixLatex(matrix)}$. Find an eigenvector for it.`],
    fields: [vectorField(r`$\mathbf{v} =$`, 2)],
    solution: [vector],
    mistakes: [
      { values: [[0, 0]], text: r`$\mathbf{0}$ is never an eigenvector.` },
      { values: [getColumn(basis, 1 - position)], text: "This is an eigenvector for the other eigenvalue." },
    ],
    check: ([answer]) => !isZeroVector(answer) && areVectorsEqual(apply(matrix, answer), answer.map((entry) => entry * value)),
    hint: r`Find a nonzero vector in the null space of $A - \lambda I$.`,
    steps: [
      r`$A - ${factorLatex(value)}I = ${matrixLatex(shifted)}$. Its rows are multiples of each other.`,
      r`$\mathbf{v} = ${pointLatex(vector)}$ solves $(A - \lambda I)\mathbf{v} = \mathbf{0}$. Every nonzero multiple is also correct.`,
      r`Check: $A\mathbf{v} = ${pointLatex(apply(matrix, vector))} = ${numberLatex(value)}\mathbf{v}$.`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), testVector: toSandboxVector(vector), layers: ["grid", "eigenvectors", "testVector"] },
  };
}

function createDiagonalizationProblem() {
  const { matrix, basis, diagonal, values } = createDiagonalizable([-3, -2, -1, 1, 2, 3, 4], 10);
  return {
    prompt: [r`Diagonalize $A = ${matrixLatex(matrix)}$. Give $P$ and $D$ with $A = PDP^{-1}$. Every correct pair counts.`],
    fields: [matrixField("$P =$"), matrixField("$D =$")],
    solution: [basis, diagonal],
    mistakes: [
      { values: [basis, diagonalMatrix(values[1], values[0])], text: r`The eigenvalues in $D$ must have the same order as the eigenvectors in $P$.` },
    ],
    check: ([p, d]) => isDiagonal(d) && !isEqual(determinant2(p), 0) && areMatricesEqual(multiply(matrix, p), multiply(p, d)),
    hint: r`The columns of $P$ are eigenvectors. The entries of $D$ are the eigenvalues in the same order.`,
    steps: [
      r`The eigenvalues are $${numberLatex(values[0])}$ and $${numberLatex(values[1])}$.`,
      r`Their eigenvectors are $${pointLatex(getColumn(basis, 0))}$ and $${pointLatex(getColumn(basis, 1))}$.`,
      r`So $P = ${matrixLatex(basis)}$ and $D = ${matrixLatex(diagonal)}$.`,
      r`Check $AP = PD$. This avoids computing $P^{-1}$.`,
    ],
    sandbox: { mode: "basis", matrix: toSandboxMatrix(matrix), basis: toSandboxMatrix(basis), testVector: { x: 2, y: 1 }, layers: ["grid", "eigenvectors"] },
  };
}

function createPowerProblem() {
  const power = randomInteger(3, 5);
  const { matrix, basis, values } = createUntil(
    () => createDiagonalizable([-2, -1, 0, 1, 2, 3], 9),
    (candidate) => {
      // With only 0, 1 and -1 the power would be too easy.
      if (!candidate.values.some((value) => Math.abs(value) > 1)) {
        return false;
      }
      const powers = candidate.values.map((value) => Math.pow(value, power));
      return findLargestEntry(conjugate(candidate.basis, diagonalMatrix(powers[0], powers[1]))) <= 250;
    }
  );
  const powers = values.map((value) => Math.pow(value, power));
  const answer = conjugate(basis, diagonalMatrix(powers[0], powers[1]));
  return {
    prompt: [
      r`$A = PDP^{-1}$ with $P = ${matrixLatex(basis)}$ and $D = ${matrixLatex(diagonalMatrix(values[0], values[1]))}$. Compute $A^${power}$.`,
    ],
    fields: [matrixField("$A^" + power + " =$")],
    solution: [answer],
    mistakes: [
      { values: [matrix.map((row) => row.map((entry) => Math.pow(entry, power)))], text: "A power of a matrix is not the power of each entry. That works only for a diagonal matrix." },
      { values: [diagonalMatrix(powers[0], powers[1])], text: r`This is $D^${power}$. You still need $P$ and $P^{-1}$ around it.` },
    ],
    check: ([value]) => areMatricesEqual(value, answer),
    hint: r`$A^k = PD^kP^{-1}$`,
    steps: [
      r`$D^${power} = ${matrixLatex(diagonalMatrix(powers[0], powers[1]))}$ and $P^{-1} = ${matrixLatex(inverse2(basis))}$.`,
      r`$A^${power} = PD^${power}P^{-1} = ${matrixLatex(answer)}$`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "eigenvectors", "testVector"] },
  };
}

function createComplexArithmeticProblem() {
  const [a, b, c, d] = [randomInteger(-3, 4), randomNonzero(-3, 3), randomInteger(-3, 3), randomNonzero(-2, 2)];
  const [first, second] = [sumLatex([a, b], ["", "i"]), sumLatex([c, d], ["", "i"])];
  const product = [a * c - b * d, a * d + b * c];
  if (Math.random() < 0.5) {
    return {
      prompt: [r`Write $(${first})(${second})$ in the form $x + yi$.`],
      fields: [numberField("$x =$"), numberField("$y =$")],
      solution: product,
      mistakes: [{ values: [a * c + b * d, product[1]], text: r`Check the sign: $i^2 = -1$, not 1.` }],
      check: (values) => areVectorsEqual(values, product),
      hint: r`Multiply out, and then replace $i^2$ by $-1$.`,
      steps: [
        r`Multiply out: $${sumLatex([a * c, a * d + b * c, b * d], ["", "i", "i^2"])}$.`,
        r`Replace $i^2$ by $-1$: $${sumLatex(product, ["", "i"])}$.`,
      ],
      sandbox: null,
    };
  }

  // Divide by c + di. The numerator is a product with the conjugate.
  const size = c * c + d * d;
  const top = [a * c + b * d, b * c - a * d];
  const quotient = top.map((entry) => entry / size);
  return {
    prompt: [r`Write $\dfrac{${first}}{${second}}$ in the form $x + yi$.`],
    fields: [numberField("$x =$"), numberField("$y =$")],
    solution: quotient,
    mistakes: [
      { values: top, text: r`This is the top after multiplying by the conjugate. Divide it by $${size}$.` },
      { values: product.map((entry) => entry / size), text: r`Multiply by the conjugate $${sumLatex([c, -d], ["", "i"])}$, not by the bottom itself.` },
    ],
    check: (values) => areVectorsEqual(values, quotient),
    hint: r`Multiply the top and the bottom by the conjugate of the bottom.`,
    steps: [
      r`The conjugate of the bottom is $${sumLatex([c, -d], ["", "i"])}$. The new bottom is $${factorLatex(c)}^2 + ${factorLatex(d)}^2 = ${size}$.`,
      r`The new top is $(${first})(${sumLatex([c, -d], ["", "i"])}) = ${sumLatex(top, ["", "i"])}$.`,
      r`So $x = ${numberLatex(quotient[0])}$ and $y = ${numberLatex(quotient[1])}$.`,
    ],
    sandbox: null,
  };
}

function createComplexProblem() {
  const [realPart, imaginaryPart] = [randomInteger(-3, 3), randomInteger(1, 3)];
  const matrix = createUntil(
    () => conjugate(randomUnimodular(), [[realPart, -imaginaryPart], [imaginaryPart, realPart]]),
    (candidate) => findLargestEntry(candidate) <= 20
  );
  const [trace, determinant] = [2 * realPart, realPart * realPart + imaginaryPart * imaginaryPart];
  return {
    prompt: [r`The eigenvalues of $A = ${matrixLatex(matrix)}$ are $a \pm bi$. Find $a$ and $b$.`],
    fields: [numberField("$a =$"), numberField("$b =$")],
    solution: [realPart, imaginaryPart],
    mistakes: [{ values: [trace, 2 * imaginaryPart], text: "The quadratic formula also divides by 2." }],
    check: ([a, b]) => isEqual(a, realPart) && isEqual(Math.abs(b), imaginaryPart),
    hint: r`Use the quadratic formula on $\lambda^2 - \mathrm{tr}(A)\lambda + \det(A)$.`,
    steps: [
      r`$\mathrm{tr}(A) = ${numberLatex(trace)}$ and $\det(A) = ${numberLatex(determinant)}$.`,
      r`$\lambda = \dfrac{${numberLatex(trace)} \pm \sqrt{${numberLatex(trace * trace - 4 * determinant)}}}{2}$, and the square root is $${2 * imaginaryPart}i$.`,
      r`So $a = ${numberLatex(realPart)}$ and $b = ${imaginaryPart}$.`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "circle", "testVector"] },
  };
}

function createCayleyHamiltonProblem() {
  const matrix = createUntil(
    () => [randomVector(2, -3, 3), randomVector(2, -3, 3)],
    ([firstRow, secondRow]) => !(firstRow[1] === 0 && secondRow[0] === 0)
  );
  const trace = matrix[0][0] + matrix[1][1];
  const determinant = determinant2(matrix);
  const factors = [trace * trace - determinant, -trace * determinant];
  return {
    prompt: [r`Let $A = ${matrixLatex(matrix)}$. Write $A^3 = pA + qI$ without computing $A^3$.`],
    fields: [numberField("$p =$"), numberField("$q =$")],
    solution: factors,
    check: (values) => areVectorsEqual(values, factors),
    hint: r`Cayley-Hamilton gives $A^2 = \mathrm{tr}(A)A - \det(A)I$. Multiply it by $A$.`,
    steps: [
      r`$\mathrm{tr}(A) = ${numberLatex(trace)}$ and $\det(A) = ${numberLatex(determinant)}$, so $A^2 = ${sumLatex([trace, -determinant], ["A", "I"])}$.`,
      r`Multiply by $A$: $A^3 = ${sumLatex([trace, -determinant], ["A^2", "A"])}$.`,
      r`Replace $A^2$ again: $A^3 = ${sumLatex(factors, ["A", "I"])}$, so $p = ${numberLatex(factors[0])}$ and $q = ${numberLatex(factors[1])}$.`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "eigenvectors"] },
  };
}

function createClassificationProblem() {
  const options = ["Diagonalizable over ℝ", "Defective, only one eigenvector line", "No real eigenvalues"];
  const kind = randomInteger(0, 2);
  const value = randomNonzero(-3, 3);
  const inner = [
    diagonalMatrix(value, value + pick([-2, -1, 1, 2])),
    [[value, 1], [0, value]],
    [[value, -pick([1, 2])], [1, value]],
  ][kind];
  const matrix = createUntil(
    () => conjugate(randomUnimodular(), inner),
    (candidate) => findLargestEntry(candidate) <= 15
  );
  const trace = matrix[0][0] + matrix[1][1];
  const determinant = determinant2(matrix);
  const discriminant = trace * trace - 4 * determinant;
  const reasons = [
    r`It is positive, so there are two different real eigenvalues. That is enough for a basis of eigenvectors.`,
    r`It is 0, so $\lambda = ${numberLatex(trace / 2)}$ is repeated. $A$ is not a multiple of $I$, so $A - \lambda I$ has rank 1 and there is only one eigenvector line.`,
    r`It is negative, so the eigenvalues are complex.`,
  ];
  return {
    prompt: [r`Classify $A = ${matrixLatex(matrix)}$.`],
    fields: [choiceField("", options)],
    solution: [kind],
    check: ([choice]) => choice === kind,
    hint: r`Look at the discriminant $\mathrm{tr}(A)^2 - 4\det(A)$ first.`,
    steps: [
      r`$\mathrm{tr}(A)^2 - 4\det(A) = ${factorLatex(trace)}^2 - 4 \cdot ${factorLatex(determinant)} = ${numberLatex(discriminant)}$`,
      reasons[kind],
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "eigenvectors", "testVector"] },
  };
}

function createJordanProblem() {
  const value = randomInteger(-3, 5);
  const rank = randomInteger(0, 2);
  const blockCount = 3 - rank;
  const largestBlock = rank + 1;
  const sizes = [[1, 1, 1], [2, 1], [3]][rank];
  return {
    prompt: [
      r`A $3 \times 3$ matrix $A$ has the only eigenvalue $${numberLatex(value)}$, and $A - ${factorLatex(value)}I$ has rank ${rank}. How many Jordan blocks does it have, and how large is the largest one?`,
    ],
    fields: [numberField("Number of blocks ="), numberField("Largest size =")],
    solution: [blockCount, largestBlock],
    mistakes: [{ values: [rank, largestBlock], text: "The number of blocks is the dimension of the eigenspace, which is 3 minus the rank." }],
    check: (values) => areVectorsEqual(values, [blockCount, largestBlock]),
    hint: r`Each block has exactly one line of eigenvectors.`,
    steps: [
      r`The eigenspace is the null space of $A - \lambda I$. Its dimension is $3 - ${rank} = ${blockCount}$, and this is the number of blocks.`,
      r`The sizes add up to 3, so they are ${sizes.join(", ")}. The largest is ${largestBlock}.`,
    ],
    sandbox: null,
  };
}

export const CHAPTER_6_TOPICS = [
  { id: "eigenvalues", title: "Find the eigenvalues", places: [["eigenvalues", "eigenvalues"]], generate: createEigenvalueProblem },
  { id: "eigenvectors", title: "Find an eigenvector", places: [["eigenvalues", "eigenvalues"]], generate: createEigenvectorProblem },
  { id: "diagonalization", title: "Diagonalize a matrix", places: [["eigenvalues", "diagonalization"]], generate: createDiagonalizationProblem },
  { id: "classification", title: "Diagonalizable or defective?", places: [["eigenvalues", "diagonalization"]], generate: createClassificationProblem },
  { id: "complex-arithmetic", title: "Multiply and divide complex numbers", places: [["eigenvalues", "complex-numbers"]], generate: createComplexArithmeticProblem },
  { id: "matrix-powers", title: "Powers of a matrix", places: [["eigenvalues", "powers"]], generate: createPowerProblem },
  { id: "complex-eigenvalues", title: "Complex eigenvalues", places: [["eigenvalues", "powers"]], generate: createComplexProblem },
  { id: "cayley-hamilton", title: "Use Cayley-Hamilton", places: [["eigenvalues", "cayley-hamilton"]], generate: createCayleyHamiltonProblem },
  { id: "jordan-blocks", title: "Count Jordan blocks", places: [["eigenvalues", "jordan-form"]], generate: createJordanProblem },
];
