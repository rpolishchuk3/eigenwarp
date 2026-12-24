// Problem generators for chapters 1 to 3.
//
// Every generator chooses the answer first and builds the question from it,
// so the numbers stay small. js/practice/topics.js describes the result.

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
  randomVector,
  shuffle,
  sumLatex,
  toSandboxMatrix,
  toSandboxVector,
  transpose,
  vectorField,
} from "./helpers.js";

const r = String.raw;

function createSystemLatex(rows, symbols) {
  const lines = rows.map((row) => sumLatex(row.slice(0, -1), symbols) + " &= " + numberLatex(row[row.length - 1]));
  return r`\begin{aligned} ${lines.join(r` \\ `)} \end{aligned}`;
}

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

// Chapter 1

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

// Chapter 2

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

// Chapter 3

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

export const PART_ONE_TOPICS = [
  { id: "linear-combinations", title: "Write a vector as a combination", places: [["systems", "vectors"]], generate: createCombinationProblem },
  { id: "in-the-span", title: "Is the vector in the span?", places: [["systems", "vectors"]], generate: createSpanProblem },
  { id: "parameter-systems", title: "Systems with a parameter", places: [["systems", "two-pictures"]], generate: createParameterProblem },
  { id: "row-reduction", title: "Solve by row reduction", places: [["systems", "row-reduction"]], generate: createSolveProblem },
  { id: "general-solution", title: "Describe all solutions", places: [["systems", "solution-sets"]], generate: createGeneralSolutionProblem },
  { id: "perpendicular-parameter", title: "Make two vectors perpendicular", places: [["systems", "lines-and-planes"]], generate: createOrthogonalParameterProblem },
  { id: "cross-product", title: "Normal vector of a plane", places: [["systems", "lines-and-planes"]], generate: createCrossProductProblem },

  { id: "matrix-from-images", title: "Find the matrix of a map", places: [["transformations", "linear-maps"]], generate: createImagesProblem },
  { id: "composition", title: "Compose two maps", places: [["transformations", "composition"]], generate: createProductProblem },
  { id: "commuting-matrices", title: "Make two matrices commute", places: [["transformations", "composition"]], generate: createCommutingProblem },
  { id: "inverse", title: "Invert a matrix", places: [["transformations", "inverses"]], generate: createInverseProblem },
  { id: "null-space", title: "Find a null space vector", places: [["transformations", "four-subspaces"]], generate: createNullSpaceProblem },
  { id: "rank-nullity", title: "Rank and nullity", places: [["transformations", "rank-nullity"]], generate: createRankProblem },

  { id: "area-scaling", title: "Area and orientation", places: [["determinants", "signed-area"]], generate: createAreaProblem },
  { id: "singular-parameter", title: "When is the matrix singular?", places: [["determinants", "signed-area"]], generate: createSingularProblem },
  { id: "determinant-3x3", title: "A 3 × 3 determinant", places: [["determinants", "row-operations"]], generate: createLargeDeterminantProblem },
  { id: "row-operation-effects", title: "Effect of row operations", places: [["determinants", "row-operations"]], generate: createRowOperationProblem },
  { id: "determinant-rules", title: "Determinant rules", places: [["determinants", "multiplicativity"]], generate: createDeterminantRulesProblem },
  { id: "permutation-parity", title: "Even or odd permutation", places: [["determinants", "permutations"]], generate: createParityProblem },
];
