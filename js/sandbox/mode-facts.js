// The sentences at the top of the panel. They describe the picture of the
// current mode.

import { createFractionLatex, findSimpleFraction } from "../math/fraction.js";
import { createEqualityLatex, createLinearExpression, createMatrixLatex, createNumberLatex } from "../math-text.js";
import {
  areMatricesClose,
  calculateDeterminant,
  createIdentityMatrix,
  invertMatrix,
  isClose,
  multiplyMatrices,
  transformPoint,
} from "../math/matrix.js";
import { reduceRows } from "../math/row-reduction.js";
import { findNullSpaceDirection } from "../math/subspaces.js";
import { solveSystem } from "../math/system.js";
import { getCurrentMatrix, state } from "./state.js";

function createPointLatex(point) {
  return "(" + createNumberLatex(point.x) + ", " + createNumberLatex(point.y) + ")";
}

/**
 * Describes Ax as a combination of the columns.
 */
function describeMap(matrix) {
  const x = state.testVector;
  const image = transformPoint(matrix, x);
  const firstColumn = "\\begin{bmatrix} " + createNumberLatex(matrix.a) + " \\\\ " + createNumberLatex(matrix.c) + " \\end{bmatrix}";
  const secondColumn = "\\begin{bmatrix} " + createNumberLatex(matrix.b) + " \\\\ " + createNumberLatex(matrix.d) + " \\end{bmatrix}";

  // Put a negative second factor in brackets, as in 2u + (-3)v.
  let secondFactor = createNumberLatex(x.y);
  if (x.y < 0) {
    secondFactor = "(" + secondFactor + ")";
  }

  return [
    "$\\mathbf{x} = (" + createNumberLatex(x.x) + ", " + createNumberLatex(x.y) + ")$",
    "$A\\mathbf{x} = " + createNumberLatex(x.x) + "\\,\\htmlClass{i-hat-value}{" + firstColumn + "} + " +
      secondFactor + "\\,\\htmlClass{j-hat-value}{" + secondColumn + "}$",
    "$A\\mathbf{x}$ lands on $(" + createNumberLatex(image.x) + ", " + createNumberLatex(image.y) + ")$.",
  ];
}

/**
 * Returns the reduced form of [A | b] as LaTeX, or null when an entry is not
 * a simple fraction.
 */
function createReducedSystemLatex(matrix, target) {
  const rows = [
    [matrix.a, matrix.b, target.x].map(findSimpleFraction),
    [matrix.c, matrix.d, target.y].map(findSimpleFraction),
  ];
  if (rows.flat().includes(null)) {
    return null;
  }
  const lines = reduceRows(rows, 3).rows.map((row) => row.map(createFractionLatex).join(" & "));
  return "\\left[\\begin{array}{cc|c} " + lines.join(" \\\\ ") + " \\end{array}\\right]";
}

/**
 * Describes the system Ax = b and all of its solutions.
 */
function describeSystem(matrix) {
  const target = state.target;
  const system = solveSystem(matrix, target);
  const sentences = [];

  if (system.type === "unique") {
    sentences.push("One solution. $\\mathbf{x} = " + createPointLatex(system.solution) + "$");
  } else if (system.type === "line") {
    const direction = createPointLatex(findNullSpaceDirection(matrix));
    sentences.push("A line of solutions. $\\mathbf{x} = " + createPointLatex(system.solution) + " + s\\," + direction + "$");
  } else if (system.type === "plane") {
    sentences.push("Every $\\mathbf{x}$ is a solution, because $A = 0$ and $\\mathbf{b} = \\mathbf{0}$.");
  } else {
    sentences.push("No solution. $\\mathbf{b}$ is not in $\\mathrm{Col}(A)$. The closest point $A$ can reach is $" + createPointLatex(system.closest) + "$.");
  }

  const symbols = ["x_1", "x_2"];
  const firstRow = createLinearExpression([matrix.a, matrix.b], symbols) + " = " + createNumberLatex(target.x);
  const secondRow = createLinearExpression([matrix.c, matrix.d], symbols) + " = " + createNumberLatex(target.y);
  sentences.push("Row 1 (solid line): $" + firstRow + "$", "Row 2 (dashed line): $" + secondRow + "$");

  const reducedForm = createReducedSystemLatex(matrix, target);
  if (reducedForm !== null) {
    sentences.push("$\\mathrm{RREF}\\,[A \\mid \\mathbf{b}] = " + reducedForm + "$");
  }
  return sentences;
}

/**
 * Describes both products of A and B.
 */
function describeComposition(matrix) {
  const other = state.secondMatrix;
  const productBA = multiplyMatrices(other, matrix);
  const productAB = multiplyMatrices(matrix, other);
  const areEqual = areMatricesClose(productBA, productAB);
  const sentences = [
    "$BA = " + createMatrixLatex(productBA) + "$, $A$ acts first",
    "$AB = " + createMatrixLatex(productAB) + "$, $B$ acts first",
  ];

  if (areMatricesClose(productBA, createIdentityMatrix())) {
    sentences.push("$BA = I$, so $B = A^{-1}$. It brings every point back.");
  } else if (areEqual) {
    sentences.push("$AB = BA$, so here the order does not matter.");
  } else {
    sentences.push("$AB \\neq BA$, so the order matters.");
  }
  sentences.push(
    "$\\det(BA) = \\det(B)\\det(A) " + createEqualityLatex(calculateDeterminant(productBA)) + "$"
  );
  return sentences;
}

/**
 * Describes x and A in the basis given by the columns of P.
 */
function describeBasis(matrix) {
  const inverse = invertMatrix(state.basis);
  const standard = "$[\\mathbf{x}]_{\\mathcal{E}} = " + createPointLatex(state.testVector) + "$, standard coordinates";
  if (inverse === null) {
    return [standard, "$\\mathbf{b}_1$ and $\\mathbf{b}_2$ lie on one line, so they are not a basis."];
  }

  const coordinates = transformPoint(inverse, state.testVector);
  const newMatrix = multiplyMatrices(inverse, multiplyMatrices(matrix, state.basis));
  const sentences = [
    standard,
    "$[\\mathbf{x}]_{\\mathcal{B}} = P^{-1}\\mathbf{x} = " + createPointLatex(coordinates) + "$",
    "$\\mathbf{x} = " + createLinearExpression([coordinates.x, coordinates.y], ["\\,\\mathbf{b}_1", "\\,\\mathbf{b}_2"]) + "$",
    "$P^{-1}AP = " + createMatrixLatex(newMatrix) + "$",
  ];
  if (isClose(newMatrix.b, 0) && isClose(newMatrix.c, 0)) {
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
