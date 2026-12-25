// The inverse of a square matrix by row reduction of [A | I].

import { createFraction } from "../math/fraction.js";
import { reduceRows } from "../math/row-reduction.js";
import { addButton, createLabFrame, showFacts } from "./lab-frame.js";
import { createFractionMatrixLatex, createMatrixGrid, showReductionSteps, UNREADABLE_BOX } from "./matrix-grid.js";

const EXAMPLES = [
  { name: "2 × 2", rows: [["1", "2"], ["3", "7"]] },
  { name: "3 × 3", rows: [["1", "0", "2"], ["2", "1", "3"], ["0", "1", "1"]] },
  { name: "Not invertible", rows: [["1", "2", "3"], ["4", "5", "6"], ["7", "8", "9"]] },
];

/**
 * Returns the rows of A with the rows of the identity matrix behind them.
 */
function attachIdentity(rows) {
  return rows.map((row, rowIndex) => {
    const identityRow = row.map((_entry, column) => createFraction(BigInt(column === rowIndex)));
    return [...row, ...identityRow];
  });
}

export function createInverseLab() {
  const frame = createLabFrame(
    "From $[A \\mid I]$ to $[I \\mid A^{-1}]$",
    "Type a square matrix. The same row operations act on both halves."
  );
  const grid = createMatrixGrid(frame.graphs, { name: "Matrix A", hasRightSide: false, onChange: showSteps });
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
    const size = rows.length;
    const result = reduceRows(attachIdentity(rows), size);
    showReductionSteps(steps, result.steps, size);

    const pivotCount = result.pivotColumns.length;
    if (pivotCount < size) {
      showFacts(frame, [
        "The left half has " + pivotCount + " of " + size + " pivots, so it never becomes $I$.",
        "$A$ is not invertible.",
      ]);
      return;
    }
    const inverse = result.rows.map((row) => row.slice(size));
    showFacts(frame, ["The left half is $I$ now, so the right half is $A^{-1} = " + createFractionMatrixLatex(inverse) + "$."]);
  }

  for (const example of EXAMPLES) {
    addButton(frame, example.name, () => {
      grid.show(example.rows);
      showSteps();
    });
  }
  grid.show(EXAMPLES[0].rows);
  showSteps();
  return frame.element;
}
