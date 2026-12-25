// Gauss-Jordan elimination with exact fractions, one step at a time.

import {
  addFractions,
  createFraction,
  createFractionLatex,
  divideFractions,
  isZeroFraction,
  multiplyFractions,
  negateFraction,
} from "./fraction.js";

function copyRows(rows) {
  return rows.map((row) => [...row]);
}

/**
 * Finds a row at or below startRow with a nonzero entry in the column.
 * Returns -1 when the rest of the column is zero.
 */
function findPivotRow(rows, startRow, column) {
  for (let rowIndex = startRow; rowIndex < rows.length; rowIndex++) {
    if (!isZeroFraction(rows[rowIndex][column])) {
      return rowIndex;
    }
  }
  return -1;
}

/**
 * Subtracts factor times the pivot row from another row.
 */
function subtractMultiple(row, pivotRow, factor) {
  return row.map((entry, column) => {
    const amount = multiplyFractions(factor, pivotRow[column]);
    return addFractions(entry, negateFraction(amount));
  });
}

/**
 * Returns a coefficient for a row operation, such as "- 2" or "+ \\tfrac{1}{3}".
 */
function createCoefficientLatex(factor) {
  const isNegativeFactor = factor.top < 0n;
  let size = factor;
  let sign = " - ";
  if (isNegativeFactor) {
    size = negateFraction(factor);
    sign = " + ";
  }

  if (size.top === 1n && size.bottom === 1n) {
    return sign;
  }
  return sign + createFractionLatex(size);
}

/**
 * Reduces a matrix to reduced row echelon form.
 *
 * variableColumns says how many columns can hold pivots. For an augmented
 * matrix this leaves out the last column.
 * Returns the steps, the final rows, and the pivot columns.
 */
export function reduceRows(startingRows, variableColumns) {
  const rows = copyRows(startingRows);
  const steps = [];
  const pivotColumns = [];
  let pivotRow = 0;

  for (let column = 0; column < variableColumns && pivotRow < rows.length; column++) {
    const foundRow = findPivotRow(rows, pivotRow, column);
    if (foundRow === -1) {
      continue;
    }

    if (foundRow !== pivotRow) {
      [rows[pivotRow], rows[foundRow]] = [rows[foundRow], rows[pivotRow]];
      const operation = "R_{" + (pivotRow + 1) + "} \\leftrightarrow R_{" + (foundRow + 1) + "}";
      steps.push({ operation: operation, rows: copyRows(rows) });
    }

    // Scale the pivot row so that the pivot becomes 1.
    const pivot = rows[pivotRow][column];
    if (pivot.top !== pivot.bottom) {
      rows[pivotRow] = rows[pivotRow].map((entry) => divideFractions(entry, pivot));
      const inverse = createFractionLatex(divideFractions(createFraction(1n), pivot));
      const name = "R_{" + (pivotRow + 1) + "}";
      steps.push({ operation: name + " \\to " + inverse + "\\," + name, rows: copyRows(rows) });
    }

    // Clear every other entry in the pivot column.
    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      const factor = rows[rowIndex][column];
      if (rowIndex !== pivotRow && !isZeroFraction(factor)) {
        rows[rowIndex] = subtractMultiple(rows[rowIndex], rows[pivotRow], factor);
        const name = "R_{" + (rowIndex + 1) + "}";
        const operation = name + " \\to " + name + createCoefficientLatex(factor) + "R_{" + (pivotRow + 1) + "}";
        steps.push({ operation: operation, rows: copyRows(rows) });
      }
    }

    pivotColumns.push(column);
    pivotRow = pivotRow + 1;
  }

  return { steps: steps, rows: rows, pivotColumns: pivotColumns };
}

/**
 * Returns the product of two matrices of fractions, of any matching sizes.
 */
export function multiplyFractionMatrices(left, right) {
  return left.map((row) => {
    return right[0].map((_entry, column) => {
      let sum = createFraction(0n);
      row.forEach((entry, index) => {
        sum = addFractions(sum, multiplyFractions(entry, right[index][column]));
      });
      return sum;
    });
  });
}
