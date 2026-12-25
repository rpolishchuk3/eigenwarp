// The product of two matrices of any small size, one entry at a time.

import { createFractionLatex, formatFraction } from "../math/fraction.js";
import { multiplyFractionMatrices } from "../math/row-reduction.js";
import { addButton, createLabFrame, showFacts } from "./lab-frame.js";
import { createMatrixGrid, UNREADABLE_BOX } from "./matrix-grid.js";

const EXAMPLES = [
  { name: "2 × 3 times 3 × 2", left: [["1", "2", "0"], ["0", "1", "3"]], right: [["2", "1"], ["0", "1"], ["1", "4"]] },
  { name: "Row times column", left: [["1", "2", "3"]], right: [["4"], ["5"], ["6"]] },
  { name: "Column times row", left: [["1"], ["2"], ["3"]], right: [["4", "5", "6"]] },
  { name: "3 × 3 times vector", left: [["1", "0", "2"], ["0", "1", "1"], ["2", "1", "0"]], right: [["3"], ["1"], ["2"]] },
];

function addMatrixBox(parent, name) {
  const box = document.createElement("div");
  box.className = "product-matrix";
  const title = document.createElement("p");
  title.className = "hint";
  title.textContent = name;
  box.append(title);
  parent.append(box);
  return box;
}

function createFactorLatex(fraction) {
  if (fraction.top < 0n) {
    return "(" + createFractionLatex(fraction) + ")";
  }
  return createFractionLatex(fraction);
}

export function createProductLab() {
  const frame = createLabFrame(
    "Rows times columns",
    "Change the numbers, then press an entry of $AB$ to see the row and the column that make it."
  );
  const row = document.createElement("div");
  row.className = "product-row";
  frame.graphs.append(row);
  const left = createMatrixGrid(addMatrixBox(row, "A"), { name: "Matrix A", hasRightSide: false, onChange: update });
  const right = createMatrixGrid(addMatrixBox(row, "B"), { name: "Matrix B", hasRightSide: false, onChange: update });
  const resultGrid = document.createElement("div");
  resultGrid.className = "entry-grid";
  addMatrixBox(row, "AB").append(resultGrid);

  // The entry of AB that is explained below the matrices.
  let chosen = { row: 0, column: 0 };

  /**
   * Writes the chosen entry as a sum of products.
   */
  function explainEntry(leftRows, rightRows, product) {
    const terms = leftRows[chosen.row].map((entry, index) => {
      return createFactorLatex(entry) + " \\cdot " + createFactorLatex(rightRows[index][chosen.column]);
    });
    const value = createFractionLatex(product[chosen.row][chosen.column]);
    showFacts(frame, [
      "Sizes: $(" + leftRows.length + " \\times " + rightRows.length + ")(" + rightRows.length + " \\times " + rightRows[0].length +
        ")$ gives $" + leftRows.length + " \\times " + rightRows[0].length + "$. The inner sizes must be equal.",
      "Row " + (chosen.row + 1) + " of $A$ times column " + (chosen.column + 1) + " of $B$: $" + terms.join(" + ") + " = " + value + "$",
    ]);
  }

  function showProduct(product) {
    resultGrid.replaceChildren();
    resultGrid.style.gridTemplateColumns = "repeat(" + product[0].length + ", 64px)";
    product.forEach((entries, rowIndex) => {
      entries.forEach((entry, columnIndex) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = formatFraction(entry);
        const isChosen = rowIndex === chosen.row && columnIndex === chosen.column;
        button.setAttribute("aria-pressed", String(isChosen));
        button.setAttribute(
          "aria-label",
          "Entry in row " + (rowIndex + 1) + ", column " + (columnIndex + 1) + " of AB: " + formatFraction(entry)
        );
        button.addEventListener("click", () => {
          chosen = { row: rowIndex, column: columnIndex };
          update();
          resultGrid.children[rowIndex * entries.length + columnIndex].focus();
        });
        resultGrid.append(button);
      });
    });
  }

  function update() {
    const leftRows = left.read();
    const rightRows = right.read();
    if (leftRows === null || rightRows === null) {
      resultGrid.replaceChildren();
      showFacts(frame, [UNREADABLE_BOX]);
      return;
    }
    const product = multiplyFractionMatrices(leftRows, rightRows);
    showProduct(product);
    left.highlight(chosen.row, -1);
    right.highlight(-1, chosen.column);
    explainEntry(leftRows, rightRows, product);
  }

  function load(example) {
    left.show(example.left);
    right.show(example.right);
    chosen = { row: 0, column: 0 };
    update();
  }

  for (const example of EXAMPLES) {
    addButton(frame, example.name, () => load(example));
  }
  load(EXAMPLES[0]);
  return frame.element;
}
