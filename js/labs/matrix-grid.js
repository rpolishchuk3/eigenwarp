// Number boxes for a matrix of any small size, and the steps of a reduction.

import { createFractionLatex } from "../math/fraction.js";
import { NUMBER_FORMATS, readNumber } from "../math/number-input.js";
import { renderFormula } from "../math-text.js";

/**
 * Adds number boxes to a lab.
 *
 * options.name          for screen readers, such as "Matrix A"
 * options.hasRightSide  true when the last column is b
 * options.onChange      runs after someone typed in a box
 *
 * Returns { show, getEntries, read }. Entries are rows of typed texts.
 */
export function createMatrixGrid(parent, options) {
  const grid = document.createElement("div");
  grid.className = "entry-grid";
  parent.append(grid);
  let entries = [];

  function addBox(rowIndex, columnIndex) {
    const input = document.createElement("input");
    input.type = "text";
    input.value = entries[rowIndex][columnIndex];
    input.maxLength = 24;
    let columnName = "column " + (columnIndex + 1);
    if (options.hasRightSide && columnIndex === entries[0].length - 1) {
      input.classList.add("is-right-side");
      columnName = "right side";
    }
    input.setAttribute("aria-label", options.name + ", row " + (rowIndex + 1) + ", " + columnName);
    input.addEventListener("input", () => {
      entries[rowIndex][columnIndex] = input.value;
      options.onChange();
    });
    grid.append(input);
  }

  function show(newEntries) {
    entries = newEntries.map((row) => [...row]);
    grid.replaceChildren();
    grid.style.gridTemplateColumns = "repeat(" + entries[0].length + ", 64px)";
    entries.forEach((row, rowIndex) => {
      row.forEach((_text, columnIndex) => addBox(rowIndex, columnIndex));
    });
  }

  /**
   * Returns the rows as fractions. If a box is not a number, it marks the box
   * and returns null.
   */
  function read() {
    const results = entries.map((row) => row.map(readNumber));
    results.flat().forEach((result, index) => {
      if (result.problem) {
        grid.children[index].setAttribute("aria-invalid", "true");
      } else {
        grid.children[index].removeAttribute("aria-invalid");
      }
    });
    if (results.flat().some((result) => result.problem)) {
      return null;
    }
    return results.map((row) => row.map((result) => result.fraction));
  }

  /**
   * Colours one row and one column, or removes the colour with -1.
   */
  function highlight(rowIndex, columnIndex) {
    const columnCount = entries[0].length;
    [...grid.children].forEach((box, index) => {
      const isInRow = Math.floor(index / columnCount) === rowIndex;
      const isInColumn = index % columnCount === columnIndex;
      box.classList.toggle("is-used", isInRow || isInColumn);
    });
  }

  return { show: show, getEntries: () => entries, read: read, highlight: highlight };
}

export const UNREADABLE_BOX = "A marked box is not a number yet. " + NUMBER_FORMATS;

export function createFractionMatrixLatex(rows) {
  const body = rows.map((row) => row.map(createFractionLatex).join(" & ")).join(" \\\\[2pt] ");
  return "\\begin{bmatrix} " + body + " \\end{bmatrix}";
}

/**
 * Returns two matrices next to each other as LaTeX, with a bar between them.
 * leftCount is the number of columns before the bar.
 */
function createAugmentedLatex(rows, leftCount) {
  const columns = "r".repeat(leftCount) + "|" + "r".repeat(rows[0].length - leftCount);
  const body = rows.map((row) => row.map(createFractionLatex).join(" & ")).join(" \\\\[2pt] ");
  return "\\left[\\begin{array}{" + columns + "} " + body + " \\end{array}\\right]";
}

/**
 * Lists the steps of a reduction from js/math/row-reduction.js.
 */
export function showReductionSteps(list, steps, leftCount) {
  list.replaceChildren();
  if (steps.length === 0) {
    const item = document.createElement("li");
    item.textContent = "This matrix is already reduced.";
    list.append(item);
  }
  for (const step of steps) {
    const item = document.createElement("li");
    const formula = document.createElement("div");
    renderFormula(formula, "\\xrightarrow{" + step.operation + "}\\quad " + createAugmentedLatex(step.rows, leftCount));
    item.append(formula);
    list.append(item);
  }
}
