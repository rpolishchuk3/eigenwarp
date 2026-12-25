// The sentences at the top of the panel. They hold the main result of the
// current mode.

import { createFractionLatex } from "../math/fraction.js";
import {
  areMatricesClose,
  createIdentityMatrix,
  invertMatrix,
  isDiagonalMatrix,
  multiplyMatrices,
  transformPoint,
} from "../math/matrix.js";
import { reduceRows } from "../math/row-reduction.js";
import { findNullSpaceDirection } from "../math/subspaces.js";
import { solveSystem } from "../math/system.js";
import {
  createEntryLatex,
  createLinearExpression,
  createMatrixEqualityLatex,
  createPointEqualityLatex,
  createPointLatex,
  createRelation,
  findExactFractions,
} from "../number-format.js";
import { getCurrentMatrix, getStages, state } from "./state.js";

function createColumnLatex(top, bottom, className) {
  const column = "\\begin{bmatrix} " + createEntryLatex(top) + " \\\\ " + createEntryLatex(bottom) + " \\end{bmatrix}";
  return "\\htmlClass{" + className + "}{" + column + "}";
}

/**
 * Describes Ax as a combination of the columns.
 */
function describeMap(matrix) {
  const x = state.testVector;
  const image = transformPoint(matrix, x);

  // Put a negative second factor in brackets, as in 2u + (-3)v.
  let secondFactor = createEntryLatex(x.y);
  if (x.y < 0) {
    secondFactor = "(" + secondFactor + ")";
  }
  const relation = createRelation([x.x, x.y, matrix.a, matrix.b, matrix.c, matrix.d]);
  return [
    "$A\\mathbf{x} " + createPointEqualityLatex(image) + "$",
    "$A\\mathbf{x} " + relation + " " + createEntryLatex(x.x) + "\\," + createColumnLatex(matrix.a, matrix.c, "i-hat-value") +
      " + " + secondFactor + "\\," + createColumnLatex(matrix.b, matrix.d, "j-hat-value") + "$",
  ];
}

/**
 * Returns the reduced form of [A | b] as LaTeX, or null when an entry is not
 * an exact fraction.
 */
function createReducedSystemLatex(matrix, target) {
  const firstRow = findExactFractions([matrix.a, matrix.b, target.x]);
  const secondRow = findExactFractions([matrix.c, matrix.d, target.y]);
  if (firstRow === null || secondRow === null) {
    return null;
  }
  const lines = reduceRows([firstRow, secondRow], 3).rows.map((row) => row.map(createFractionLatex).join(" & "));
  return "\\left[\\begin{array}{cc|c} " + lines.join(" \\\\ ") + " \\end{array}\\right]";
}

/**
 * Describes the solutions of Ax = b in one or two sentences.
 */
function describeSolutions(matrix, target) {
  const system = solveSystem(matrix, target);
  if (system.type === "unique") {
    return ["One solution. $\\mathbf{x} " + createPointEqualityLatex(system.solution) + "$"];
  }
  if (system.type === "line") {
    const direction = findNullSpaceDirection(matrix);
    const { x, y } = system.solution;
    const relation = createRelation([x, y, direction.x, direction.y]);
    return [
      "Infinitely many solutions, on a line. $\\mathbf{x} " + relation + " " + createPointLatex(system.solution) +
        " + s\\," + createPointLatex(direction) + "$",
    ];
  }
  if (system.type === "plane") {
    return ["Every $\\mathbf{x}$ is a solution, because $A = 0$ and $\\mathbf{b} = \\mathbf{0}$."];
  }
  return [
    "No solution. $\\mathbf{b}$ is not in $\\mathrm{Col}(A)$.",
    "The closest point that $A$ can reach is $" + createPointLatex(system.closest) + "$.",
  ];
}

/**
 * Describes the system Ax = b and all of its solutions.
 */
function describeSystem(matrix) {
  const target = state.target;
  const symbols = ["x_1", "x_2"];
  const firstRow = createLinearExpression([matrix.a, matrix.b], symbols);
  const secondRow = createLinearExpression([matrix.c, matrix.d], symbols);
  const firstRelation = createRelation([matrix.a, matrix.b, target.x]);
  const secondRelation = createRelation([matrix.c, matrix.d, target.y]);

  const sentences = [
    ...describeSolutions(matrix, target),
    "Row 1 (solid line): $" + firstRow + " " + firstRelation + " " + createEntryLatex(target.x) + "$",
    "Row 2 (dashed line): $" + secondRow + " " + secondRelation + " " + createEntryLatex(target.y) + "$",
  ];
  const reducedForm = createReducedSystemLatex(matrix, target);
  if (reducedForm !== null) {
    sentences.push("$\\mathrm{RREF}\\,[A \\mid \\mathbf{b}] = " + reducedForm + "$");
  }
  return sentences;
}

/**
 * Describes the two steps of the chosen order and compares BA with AB.
 */
function describeComposition(matrix) {
  const other = state.secondMatrix;
  const [secondName, firstName] = state.order;
  const [first, second] = getStages();
  const middle = transformPoint(first, state.testVector);
  const end = transformPoint(second, middle);
  const productBA = multiplyMatrices(other, matrix);
  const productAB = multiplyMatrices(matrix, other);

  const sentences = [
    "Step 1, $" + firstName + "$ acts first: $" + firstName + "\\mathbf{x} " + createPointEqualityLatex(middle) + "$",
    "Step 2, then $" + secondName + "$: $" + secondName + "(" + firstName + "\\mathbf{x}) " + createPointEqualityLatex(end) + "$",
    "First $A$, then $B$: $BA " + createMatrixEqualityLatex(productBA) + "$",
    "First $B$, then $A$: $AB " + createMatrixEqualityLatex(productAB) + "$",
  ];
  if (areMatricesClose(productBA, createIdentityMatrix())) {
    sentences.push("$BA = I$, so $B = A^{-1}$. It brings every point back.");
  } else if (areMatricesClose(productBA, productAB)) {
    sentences.push("$AB = BA$, so for these two matrices the order does not matter.");
  } else {
    sentences.push("$AB \\neq BA$. In the other order, the second matrix gets a different vector to work on.");
  }
  return sentences;
}

/**
 * Describes x and A in the basis given by the columns of P.
 */
function describeBasis(matrix) {
  const inverse = invertMatrix(state.basis);
  const standard = "Standard coordinates: $\\mathbf{x} " + createPointEqualityLatex(state.testVector) + "$";
  if (inverse === null) {
    return [standard, "$\\mathbf{b}_1$ and $\\mathbf{b}_2$ lie on one line, so they are not a basis."];
  }

  const coordinates = solveSystem(state.basis, state.testVector).solution;
  const mix = createLinearExpression([coordinates.x, coordinates.y], ["\\,\\mathbf{b}_1", "\\,\\mathbf{b}_2"]);
  const newMatrix = multiplyMatrices(inverse, multiplyMatrices(matrix, state.basis));
  const sentences = [
    standard,
    "New coordinates: $[\\mathbf{x}]_{\\mathcal{B}} = P^{-1}\\mathbf{x} " + createPointEqualityLatex(coordinates) + "$",
    "They mean $\\mathbf{x} " + createRelation([coordinates.x, coordinates.y]) + " " + mix + "$",
    "The map $A$ in the basis $\\mathcal{B}$: $P^{-1}AP " + createMatrixEqualityLatex(newMatrix) + "$",
  ];
  if (isDiagonalMatrix(newMatrix)) {
    sentences.push("This is diagonal, so $\\mathbf{b}_1$ and $\\mathbf{b}_2$ are eigenvectors of $A$.");
  }
  return sentences;
}

const DESCRIPTIONS = {
  map: describeMap,
  system: describeSystem,
  compose: describeComposition,
  basis: describeBasis,
};

export function describeMode() {
  return DESCRIPTIONS[state.mode](getCurrentMatrix());
}
