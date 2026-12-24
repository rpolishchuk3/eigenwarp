// Row reduction of any small augmented matrix, with exact fractions.

import { createFraction, createFractionLatex, isZeroFraction, negateFraction, parseFraction } from "../math/fraction.js";
import { renderFormula } from "../math-text.js";
import { reduceRows } from "../math/row-reduction.js";
import { addButton, createLabFrame, showFacts } from "./lab-frame.js";

const MAX_ROWS = 4;
const MAX_VARIABLES = 5;

const EXAMPLES = [
  { name: "One solution", rows: [["1", "1", "1", "6"], ["0", "2", "5", "-4"], ["2", "5", "-1", "27"]] },
  { name: "Free variable", rows: [["1", "2", "1", "3"], ["2", "4", "0", "2"], ["3", "6", "1", "5"]] },
  { name: "No solution", rows: [["1", "2", "3"], ["2", "4", "7"]] },
  { name: "Fractions", rows: [["1/2", "1/3", "1"], ["1/4", "1", "2"]] },
];

/**
 * Returns an augmented matrix as LaTeX, with a bar before the last column.
 */
function createAugmentedLatex(rows) {
  const variableCount = rows[0].length - 1;
  const columns = "r".repeat(variableCount) + "|r";
  const body = rows.map((row) => row.map(createFractionLatex).join(" & ")).join(" \\\\[2pt] ");
  return "\\left[\\begin{array}{" + columns + "} " + body + " \\end{array}\\right]";
}

function createColumnLatex(entries) {
  return "\\begin{bmatrix} " + entries.map(createFractionLatex).join(" \\\\ ") + " \\end{bmatrix}";
}

/**
 * Describes the solution set of a reduced augmented matrix.
 */
function describeSolution(result) {
  const variableCount = result.rows[0].length - 1;
  const rank = result.pivotColumns.length;

  // A row 0 = c with c not zero can never be true.
  for (const row of result.rows.slice(rank)) {
    if (!isZeroFraction(row[variableCount])) {
      return ["The last nonzero row says $0 = " + createFractionLatex(row[variableCount]) + "$, so there is no solution."];
    }
  }

  // Start with every free variable equal to zero.
  const zero = createFraction(0n);
  const particular = new Array(variableCount).fill(zero);
  for (let index = 0; index < rank; index++) {
    particular[result.pivotColumns[index]] = result.rows[index][variableCount];
  }

  const freeColumns = [];
  for (let column = 0; column < variableCount; column++) {
    if (!result.pivotColumns.includes(column)) {
      freeColumns.push(column);
    }
  }

  let solution = "\\mathbf{x} = " + createColumnLatex(particular);
  const parameters = ["s", "t", "u", "v", "w"];
  freeColumns.forEach((freeColumn, position) => {
    // Set this free variable to 1 and the others to 0, and solve Ax = 0.
    const direction = new Array(variableCount).fill(zero);
    direction[freeColumn] = createFraction(1n);
    for (let index = 0; index < rank; index++) {
      direction[result.pivotColumns[index]] = negateFraction(result.rows[index][freeColumn]);
    }
    solution = solution + " + " + parameters[position] + createColumnLatex(direction);
  });

  const pivotNames = result.pivotColumns.map((column) => "x_" + (column + 1)).join(", ");
  const freeNames = freeColumns.map((column) => "x_" + (column + 1)).join(", ");
  const facts = [];
  if (rank > 0) {
    facts.push("Pivot variables: $" + pivotNames + "$");
  }
  if (freeColumns.length > 0) {
    facts.push("Free variables: $" + freeNames + "$");
  }
  facts.push("Solution: $" + solution + "$");
  return facts;
}

export function createRowReductionLab() {
  const frame = createLabFrame(
    "Row reduction, step by step",
    "Type whole numbers, decimals or fractions such as 2/3. The last column is $\\mathbf{b}$. Every step is exact."
  );
  const grid = document.createElement("div");
  grid.className = "entry-grid";
  const steps = document.createElement("ol");
  steps.className = "reduction-steps";
  frame.graphs.append(grid, steps);
  let entries = EXAMPLES[1].rows.map((row) => [...row]);

  function showSteps() {
    steps.replaceChildren();
    const rows = entries.map((row) => row.map(parseFraction));
    if (rows.some((row) => row.includes(null))) {
      showFacts(frame, ["Fill every box with a number, for example 4, -1.5 or 2/3."]);
      return;
    }

    const result = reduceRows(rows, rows[0].length - 1);
    if (result.steps.length === 0) {
      const item = document.createElement("li");
      item.textContent = "This matrix is already reduced.";
      steps.append(item);
    }
    for (const step of result.steps) {
      const item = document.createElement("li");
      const formula = document.createElement("div");
      renderFormula(formula, "\\xrightarrow{" + step.operation + "}\\quad " + createAugmentedLatex(step.rows));
      item.append(formula);
      steps.append(item);
    }
    showFacts(frame, describeSolution(result));
  }

  function showGrid() {
    grid.replaceChildren();
    grid.style.gridTemplateColumns = "repeat(" + entries[0].length + ", 64px)";
    entries.forEach((row, rowIndex) => {
      row.forEach((text, columnIndex) => {
        const input = document.createElement("input");
        input.type = "text";
        input.value = text;
        input.maxLength = 12;
        const isRightSide = columnIndex === row.length - 1;
        input.classList.toggle("is-right-side", isRightSide);
        let columnName = "column " + (columnIndex + 1);
        if (isRightSide) {
          columnName = "right side";
        }
        input.setAttribute("aria-label", "Row " + (rowIndex + 1) + ", " + columnName);
        input.addEventListener("input", () => {
          entries[rowIndex][columnIndex] = input.value;
          showSteps();
        });
        grid.append(input);
      });
    });
  }

  function load(rows) {
    entries = rows.map((row) => [...row]);
    showGrid();
    showSteps();
  }

  function changeRowCount(change) {
    const newCount = entries.length + change;
    if (newCount < 1 || newCount > MAX_ROWS) {
      return;
    }
    if (change > 0) {
      load([...entries, new Array(entries[0].length).fill("0")]);
    } else {
      load(entries.slice(0, newCount));
    }
  }

  function changeVariableCount(change) {
    const newCount = entries[0].length - 1 + change;
    if (newCount < 1 || newCount > MAX_VARIABLES) {
      return;
    }

    // Add or remove the column just before the right side.
    load(entries.map((row) => {
      const newRow = [...row];
      if (change > 0) {
        newRow.splice(row.length - 1, 0, "0");
      } else {
        newRow.splice(row.length - 2, 1);
      }
      return newRow;
    }));
  }

  for (const example of EXAMPLES) {
    addButton(frame, example.name, () => load(example.rows));
  }
  addButton(frame, "+ Row", () => changeRowCount(1));
  addButton(frame, "− Row", () => changeRowCount(-1));
  addButton(frame, "+ Variable", () => changeVariableCount(1));
  addButton(frame, "− Variable", () => changeVariableCount(-1));
  load(entries);
  return frame.element;
}
