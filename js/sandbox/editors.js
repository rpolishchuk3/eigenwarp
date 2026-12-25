// The number boxes for matrices and vectors in the panel.
//
// A box always shows what was typed. If that is not a number, the text stays
// in the box, the box is marked, and a sentence under the boxes explains the
// problem and says which number the graph still uses.

import { countTypedDigits, readNumber } from "../math/number-input.js";
import { renderFormula } from "../math-text.js";
import { areFractionsChosen, formatEntry, isEntryExact, MAX_EXACT_DIGITS } from "../number-format.js";
import { requestRender } from "../render-loop.js";
import { areAllowed, LARGEST_NUMBER, SMALLEST_NUMBER } from "./state.js";

const ARROW_KEY_STEP = 0.1;

// The narrowest box, in characters.
const MIN_ENTRY_LENGTH = 5;

const message = document.getElementById("editor-message");

// The boxes with a problem, as input => { name, problem }.
const problems = new Map();

function addPart(parent, tagName, className) {
  const element = document.createElement(tagName);
  element.className = className;
  parent.append(element);
  return element;
}

/**
 * Reads a box. Returns { value }, or { problem, isUnfinished }.
 */
function readBox(text) {
  const result = readNumber(text);
  if (result.problem) {
    return result;
  }
  if (countTypedDigits(text) > MAX_EXACT_DIGITS) {
    return { problem: "Use at most " + MAX_EXACT_DIGITS + " digits.", isUnfinished: false };
  }
  if (!areAllowed([result.value])) {
    if (Math.abs(result.value) > LARGEST_NUMBER) {
      return { problem: "Numbers can be at most 10,000 in size.", isUnfinished: false };
    }
    return { problem: "Numbers other than 0 must be at least " + SMALLEST_NUMBER + " in size.", isUnfinished: true };
  }
  return result;
}

/**
 * Shows the first problem under the boxes, or hides the message.
 */
function updateMessage() {
  const [problem] = problems.values();
  message.hidden = problem === undefined;
  message.classList.remove("is-note");
  if (problem === undefined) {
    message.textContent = "";
    return;
  }
  const text = problem.name + ": " + problem.text + " The graph still uses " + formatEntry(problem.usedValue) + ".";
  if (message.textContent !== text) {
    message.textContent = text;
  }
}

/**
 * Shows a sentence under the boxes that does not belong to one box.
 */
export function showEditorNote(text) {
  message.hidden = false;
  message.classList.add("is-note");
  message.textContent = text;
}

/**
 * Adds one number box. entry has { id, name, read, write }, where read returns
 * the stored number and write stores a new one. Returns { input, update }.
 */
function createBox(parent, entry) {
  const input = addPart(parent, "input", "");
  input.id = entry.id;
  input.type = "text";
  input.inputMode = "text";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.maxLength = 24;
  input.setAttribute("aria-label", entry.name);
  input.setAttribute("aria-describedby", "editor-message");

  // The last typed text with its number. It is shown for as long as the stored
  // number stays the same, so that 1.50 or 2/4 do not change on their own.
  let typed = null;

  function clearProblem() {
    problems.delete(input);
    input.removeAttribute("aria-invalid");
    updateMessage();
  }

  function reportProblem(text) {
    problems.set(input, { name: entry.name, text: text, usedValue: entry.read() });
    input.setAttribute("aria-invalid", "true");
    updateMessage();
  }

  input.addEventListener("input", () => {
    const result = readBox(input.value);
    if (result.problem) {
      // Do not complain about "-" or "1/" while the next key is still coming.
      typed = { text: input.value, value: entry.read() };
      if (!result.isUnfinished) {
        reportProblem(result.problem);
      }
      return;
    }
    clearProblem();
    typed = { text: input.value, value: result.value };
    entry.write(result.value);
    requestRender();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && problems.has(input)) {
      typed = null;
      clearProblem();
      requestRender();
      return;
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
      return;
    }
    let change = ARROW_KEY_STEP;
    if (event.key === "ArrowDown") {
      change = -ARROW_KEY_STEP;
    }

    // Keep the cursor from jumping to the start or end of the text.
    event.preventDefault();
    const newValue = Number((entry.read() + change).toPrecision(MAX_EXACT_DIGITS));
    if (areAllowed([newValue])) {
      typed = null;
      clearProblem();
      entry.write(newValue);
      requestRender();
    }
  });

  input.addEventListener("blur", () => {
    const result = readBox(input.value);
    if (result.problem) {
      reportProblem(result.problem);
    }
    requestRender();
  });

  function update() {
    const value = entry.read();
    const isTextCurrent = typed !== null && typed.value === value;
    const isReformatted = areFractionsChosen() && document.activeElement !== input && !problems.has(input);
    if (isTextCurrent && !isReformatted) {
      return;
    }
    // Something else changed the number, such as a drag or undo.
    typed = null;
    if (problems.has(input)) {
      clearProblem();
    }
    input.value = formatEntry(value);
    input.classList.toggle("is-rounded", !isEntryExact(value));
    input.title = "";
    if (!isEntryExact(value)) {
      input.title = "Rounded on the screen. The calculations use " + value + ".";
    }
  }

  return { input: input, update: update };
}

/**
 * Adds a grid of number boxes between two brackets.
 *
 * options.id        start of the id of every box, such as "matrix"
 * options.label     name of the matrix or vector for messages, such as "A"
 * options.symbol    LaTeX in front of the brackets
 * options.names     the names of the entries, row by row
 * options.columns   [{ header, className }], where the header is LaTeX
 * options.read      function that returns an object with all entries
 * options.write     function that stores such an object
 *
 * Returns { element, update }. update shows the stored numbers.
 */
export function createEditor(parent, options) {
  const { id, label, symbol, names, columns, read, write } = options;
  const element = addPart(parent, "div", "editor");
  element.setAttribute("role", "group");
  element.setAttribute("aria-label", label);
  renderFormula(addPart(element, "span", "editor-symbol"), symbol + " =");
  const grid = addPart(element, "div", "matrix");
  grid.style.gridTemplateColumns = "repeat(" + columns.length + ", var(--entry-width))";

  for (const column of columns) {
    const header = addPart(grid, "span", "column-header " + column.className);
    if (column.header) {
      renderFormula(header, column.header);
    }
  }

  const boxes = names.map((name, index) => {
    const row = Math.floor(index / columns.length) + 1;
    const column = (index % columns.length) + 1;
    let position = ", row " + row;
    if (columns.length > 1) {
      position = position + ", column " + column;
    }
    return createBox(grid, {
      id: id + "-" + name,
      name: label + position,
      read: () => read()[name],
      write: (value) => write({ ...read(), [name]: value }),
    });
  });

  function update() {
    let length = MIN_ENTRY_LENGTH;
    for (const box of boxes) {
      box.update();
      length = Math.max(length, box.input.value.length);
    }
    grid.style.setProperty("--entry-width", length + 1.5 + "ch");
  }

  return { element: element, update: update };
}

