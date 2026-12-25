// LaTeX and answer fields for the practice problems.

import { createNumberLatexExact } from "../number-format.js";

export function numberLatex(value) {
  return createNumberLatexExact(value);
}

/**
 * Returns a number for use after another factor, with brackets if negative.
 */
export function factorLatex(value) {
  if (value < 0) {
    return "(" + numberLatex(value) + ")";
  }
  return numberLatex(value);
}

export function pointLatex(vector) {
  return "(" + vector.map(numberLatex).join(", ") + ")";
}

export function matrixLatex(matrix) {
  return "\\begin{bmatrix} " + matrix.map((row) => row.map(numberLatex).join(" & ")).join(" \\\\ ") + " \\end{bmatrix}";
}

/**
 * Returns a sum such as "2x - y" for the factors 2 and -1.
 */
export function sumLatex(factors, symbols) {
  let text = "";
  factors.forEach((factor, index) => {
    if (factor === 0) {
      return;
    }
    let size = numberLatex(Math.abs(factor));
    if (size === "1" && symbols[index] !== "") {
      size = "";
    }
    let sign = "";
    if (factor < 0) {
      sign = "-";
    } else if (text !== "") {
      sign = "+";
    }
    text = text + sign + size + symbols[index];
  });
  if (text === "") {
    return "0";
  }
  return text;
}

/**
 * Converts rows to the { a, b, c, d } form of the sandbox.
 */
export function toSandboxMatrix(matrix) {
  return { a: matrix[0][0], b: matrix[0][1], c: matrix[1][0], d: matrix[1][1] };
}

export function toSandboxVector(vector) {
  return { x: vector[0], y: vector[1] };
}

// The kinds of answer fields. A problem can have several of them.

export function numberField(label) {
  return { type: "number", label: label };
}

export function vectorField(label, size) {
  return { type: "vector", label: label, rows: size, columns: 1 };
}

export function matrixField(label, rows = 2, columns = 2) {
  return { type: "matrix", label: label, rows: rows, columns: columns };
}

export function choiceField(label, options) {
  return { type: "choice", label: label, options: options };
}
