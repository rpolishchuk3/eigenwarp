// Row reduction of any small augmented matrix, with exact fractions.

import { createFraction, createFractionLatex, isZeroFraction, negateFraction } from "../math/fraction.js";
import { reduceRows } from "../math/row-reduction.js";
import { addButton, createLabFrame, showFacts } from "./lab-frame.js";
import { createMatrixGrid, showReductionSteps, UNREADABLE_BOX } from "./matrix-grid.js";

const MAX_ROWS = 4;
const MAX_VARIABLES = 5;

const EXAMPLES = [
  { name: "One solution", rows: [["1", "1", "1", "6"], ["0", "2", "5", "-4"], ["2", "5", "-1", "27"]] },
  { name: "Free variable", rows: [["1", "2", "1", "3"], ["2", "4", "0", "2"], ["3", "6", "1", "5"]] },
  { name: "No solution", rows: [["1", "2", "3"], ["2", "4", "7"]] },
  { name: "Fractions", rows: [["1/2", "1/3", "1"], ["1/4", "1", "2"]] },
];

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
  const grid = createMatrixGrid(frame.graphs, { name: "Augmented matrix", hasRightSide: true, onChange: showSteps });
  const steps = document.createElement("ol");
  steps.className = "reduction-steps";
  frame.graphs.append(steps);

  function showSteps() {
    const rows = grid.read();
    if (rows === null) {
      steps.replaceChildren();
      showFacts(frame, [UNREADABLE_BOX]);
      return;
    }
    const variableCount = rows[0].length - 1;
    const result = reduceRows(rows, variableCount);
    showReductionSteps(steps, result.steps, variableCount);
    showFacts(frame, describeSolution(result));
  }

  function load(entries) {
    grid.show(entries);
    showSteps();
  }

  function changeRowCount(change) {
    const entries = grid.getEntries();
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
    const entries = grid.getEntries();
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
  load(EXAMPLES[1].rows);
  return frame.element;
}
