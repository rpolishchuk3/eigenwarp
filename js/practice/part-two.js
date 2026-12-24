// Problem generators for chapters 4 to 7. They work like the ones in
// js/practice/part-one.js.

import {
  addMultiple,
  apply,
  areMatricesEqual,
  areVectorsEqual,
  choiceField,
  createUntil,
  cross,
  determinant2,
  dot,
  factorLatex,
  findLargestEntry,
  getColumn,
  inverse2,
  isEqual,
  isMultiple,
  isZeroVector,
  matrixField,
  matrixLatex,
  multiply,
  numberField,
  numberLatex,
  pick,
  pointLatex,
  randomInteger,
  randomNonzero,
  randomUnimodular,
  randomVector,
  shuffle,
  sumLatex,
  toSandboxMatrix,
  toSandboxVector,
  transpose,
  vectorField,
} from "./helpers.js";

const r = String.raw;

const IDENTITY = [[1, 0], [0, 1]];

function diagonalMatrix(first, second) {
  return [[first, 0], [0, second]];
}

/**
 * Returns P D P^-1.
 */
function conjugate(basis, middle) {
  return multiply(multiply(basis, middle), inverse2(basis));
}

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

function isDiagonal(matrix) {
  return isEqual(matrix[0][1], 0) && isEqual(matrix[1][0], 0);
}

function columnsLatex(basis, names) {
  return names.map((name, index) => name + " = " + pointLatex(getColumn(basis, index))).join(r`,\; `);
}

// Chapter 4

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

// Chapter 5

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

// Vectors that are perpendicular to each other, three at a time.
const ORTHOGONAL_SETS = [
  [[1, 1, 1], [1, -2, 1], [1, 0, -1]],
  [[1, 1, 0], [1, -1, 2], [-1, 1, 1]],
  [[2, 1, 2], [-2, 2, 1], [1, 2, -2]],
  [[1, 0, 1], [1, 1, -1], [-1, 2, 1]],
  [[1, 2, 0], [2, -1, 1], [2, -1, -5]],
];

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
    check: ([value]) => isEqual(value, variant.answer),
    hint: r`Multiply $f$ and $g$, integrate, and set the result to 0.`,
    steps: [
      r`$\langle f, g \rangle = \int_{${numberLatex(variant.start)}}^{${end}} (${variant.first}) \cdot ${variant.second}\,dx = ${variant.integral}$`,
      r`This is 0 for $k = ${numberLatex(variant.answer)}$.`,
    ],
    sandbox: null,
  };
}

// Chapter 6

function createEigenvalueProblem() {
  const { matrix, values } = createDiagonalizable([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5], 12);
  const [trace, determinant] = [values[0] + values[1], values[0] * values[1]];
  return {
    prompt: [r`Find both eigenvalues of $A = ${matrixLatex(matrix)}$. The order does not matter.`],
    fields: [numberField(r`$\lambda_1 =$`), numberField(r`$\lambda_2 =$`)],
    solution: values,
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
    check: ([value]) => areMatricesEqual(value, answer),
    hint: r`$A^k = PD^kP^{-1}$`,
    steps: [
      r`$D^${power} = ${matrixLatex(diagonalMatrix(powers[0], powers[1]))}$ and $P^{-1} = ${matrixLatex(inverse2(basis))}$.`,
      r`$A^${power} = PD^${power}P^{-1} = ${matrixLatex(answer)}$`,
    ],
    sandbox: { mode: "map", matrix: toSandboxMatrix(matrix), layers: ["grid", "eigenvectors", "testVector"] },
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
    check: (values) => areVectorsEqual(values, [blockCount, largestBlock]),
    hint: r`Each block has exactly one line of eigenvectors.`,
    steps: [
      r`The eigenspace is the null space of $A - \lambda I$. Its dimension is $3 - ${rank} = ${blockCount}$, and this is the number of blocks.`,
      r`The sizes add up to 3, so they are ${sizes.join(", ")}. The largest is ${largestBlock}.`,
    ],
    sandbox: null,
  };
}

// Chapter 7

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

export const PART_TWO_TOPICS = [
  { id: "dimension", title: "Dimension of a space", places: [["vector-spaces", "bases"]], generate: createDimensionProblem },
  { id: "coordinates", title: "Coordinates in a new basis", places: [["vector-spaces", "coordinates"]], generate: createCoordinatesProblem },
  { id: "polynomial-coordinates", title: "Coordinates of a polynomial", places: [["vector-spaces", "coordinates"]], generate: createPolynomialCoordinatesProblem },
  { id: "change-of-basis-matrix", title: "Change of basis matrix", places: [["vector-spaces", "change-of-basis"]], generate: createChangeMatrixProblem },
  { id: "operator-matrix", title: "A map in a new basis", places: [["vector-spaces", "change-of-basis"]], generate: createOperatorProblem },
  { id: "sums-and-quotients", title: "Dimensions of sums and quotients", places: [["vector-spaces", "direct-sums"]], generate: createSumDimensionProblem },

  { id: "line-projection", title: "Project onto a line", places: [["orthogonality", "dot-products"]], generate: createLineProjectionProblem },
  { id: "orthogonal-complement", title: "Orthogonal complement", places: [["orthogonality", "dot-products"]], generate: createComplementProblem },
  { id: "gram-schmidt-two", title: "Gram-Schmidt, second step", places: [["orthogonality", "gram-schmidt"]], generate: createTwoStepProblem },
  { id: "gram-schmidt-three", title: "Gram-Schmidt, third step", places: [["orthogonality", "gram-schmidt"]], generate: createThreeStepProblem },
  { id: "plane-projection", title: "Project onto a plane", places: [["orthogonality", "projections"]], generate: createPlaneProjectionProblem },
  { id: "least-squares", title: "Least squares line", places: [["orthogonality", "least-squares"]], generate: createLeastSquaresProblem },
  { id: "orthogonal-functions", title: "Orthogonal functions", places: [["orthogonality", "inner-products"]], generate: createFunctionProblem },

  { id: "eigenvalues", title: "Find the eigenvalues", places: [["eigenvalues", "eigenvalues"]], generate: createEigenvalueProblem },
  { id: "eigenvectors", title: "Find an eigenvector", places: [["eigenvalues", "eigenvalues"]], generate: createEigenvectorProblem },
  { id: "diagonalization", title: "Diagonalize a matrix", places: [["eigenvalues", "diagonalization"]], generate: createDiagonalizationProblem },
  { id: "classification", title: "Diagonalizable or defective?", places: [["eigenvalues", "diagonalization"]], generate: createClassificationProblem },
  { id: "matrix-powers", title: "Powers of a matrix", places: [["eigenvalues", "powers"]], generate: createPowerProblem },
  { id: "complex-eigenvalues", title: "Complex eigenvalues", places: [["eigenvalues", "powers"]], generate: createComplexProblem },
  { id: "cayley-hamilton", title: "Use Cayley-Hamilton", places: [["eigenvalues", "cayley-hamilton"]], generate: createCayleyHamiltonProblem },
  { id: "jordan-blocks", title: "Count Jordan blocks", places: [["eigenvalues", "jordan-form"]], generate: createJordanProblem },

  { id: "orthogonal-diagonalization", title: "Diagonalize a symmetric matrix", places: [["svd", "spectral-theorem"]], generate: createOrthogonalDiagonalizationProblem },
  { id: "form-matrix", title: "Matrix of a quadratic form", places: [["svd", "quadratic-forms"]], generate: createFormMatrixProblem },
  { id: "definiteness", title: "Classify a quadratic form", places: [["svd", "quadratic-forms"]], generate: createDefinitenessProblem },
  { id: "hermitian", title: "Spot the Hermitian matrix", places: [["svd", "complex-inner-products"]], generate: createHermitianProblem },
  { id: "singular-values", title: "Singular values", places: [["svd", "singular-values"]], generate: createSingularValueProblem },
  { id: "rank-one-svd", title: "Singular values at rank 1", places: [["svd", "singular-values"]], generate: createRankOneSvdProblem },
];
