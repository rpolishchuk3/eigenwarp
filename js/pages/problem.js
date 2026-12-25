// The parts of a practice question: its text, the answer fields, and the
// solution.
//
// Every answer field gives { value, exactValue } when it is filled in. While
// it is not, it gives { problem } with a sentence that says what is missing.

import { findSection } from "../chapters/index.js";
import { readNumber } from "../math/number-input.js";
import { renderFormula } from "../math-text.js";
import { PRECISION_RULE, undoRounding } from "../practice/answers.js";
import { createSandboxAddress } from "../sandbox/link.js";
import { addButton, addElement, addLink } from "./elements.js";

/**
 * Reads one number box, and marks it if the text in it is not a number.
 */
function readInput(input) {
  const result = readNumber(input.value);
  if (result.problem) {
    input.setAttribute("aria-invalid", "true");
    if (input.value.trim() === "") {
      return { problem: "Fill in every box first. The empty ones are marked." };
    }
    return { problem: result.problem };
  }
  input.removeAttribute("aria-invalid");
  return { value: result.value, exactValue: undoRounding(result.value, input.value) };
}

/**
 * Joins the results of several boxes. The first problem stands for all.
 */
function joinResults(results) {
  const failure = results.find((result) => result.problem);
  if (failure) {
    return failure;
  }
  return {
    value: results.map((result) => result.value),
    exactValue: results.map((result) => result.exactValue),
  };
}

function createInput(parent, label) {
  const input = addElement(parent, "input", "answer-input");
  input.type = "text";
  input.autocomplete = "off";
  input.maxLength = 24;
  input.setAttribute("aria-label", label);
  return input;
}

/**
 * Adds the boxes for a vector or matrix. Returns a function that reads them.
 */
function addMatrixInputs(parent, field) {
  const grid = addElement(parent, "div", "matrix");
  grid.style.gridTemplateColumns = "repeat(" + field.columns + ", var(--entry-width))";
  const rows = [];
  for (let row = 0; row < field.rows; row++) {
    const inputs = [];
    for (let column = 0; column < field.columns; column++) {
      inputs.push(createInput(grid, "Row " + (row + 1) + ", column " + (column + 1)));
    }
    rows.push(inputs);
  }

  return () => {
    // A vector has one box in each row, so its rows are plain numbers.
    if (field.type === "vector") {
      return joinResults(rows.map((inputs) => readInput(inputs[0])));
    }
    return joinResults(rows.map((inputs) => joinResults(inputs.map(readInput))));
  };
}

/**
 * Adds buttons of which one can be chosen. Returns a function that gives the
 * position of the chosen one.
 */
function addChoices(parent, field) {
  const group = addElement(parent, "div", "answer-choices");
  group.setAttribute("role", "group");
  let chosenIndex = null;
  const buttons = field.options.map((option, index) =>
    addButton(group, option, () => {
      chosenIndex = index;
      buttons.forEach((button, position) => button.setAttribute("aria-pressed", String(position === index)));
    })
  );
  buttons.forEach((button) => button.setAttribute("aria-pressed", "false"));
  return () => {
    if (chosenIndex === null) {
      return { problem: "Choose one of the options first." };
    }
    return { value: chosenIndex, exactValue: chosenIndex };
  };
}

/**
 * Adds a list whose steps can be moved up and down. Returns a function that
 * gives the current order.
 */
function addOrderList(parent, field) {
  const list = addElement(parent, "ol", "order-list");
  const order = [...field.startOrder];

  function move(position, change) {
    const step = order[position];
    order[position] = order[position + change];
    order[position + change] = step;
    show();

    // Keep the focus on the moved step, so it can be moved again by keyboard.
    const buttons = list.children[position + change].querySelectorAll("button");
    let button = buttons[0];
    if (change === 1) {
      button = buttons[1];
    }
    if (button.disabled) {
      button = list.children[position + change].querySelector("button:enabled");
    }
    button.focus();
  }

  function show() {
    list.replaceChildren();
    order.forEach((step, position) => {
      const item = addElement(list, "li");
      addElement(item, "span", "", field.steps[step]);
      const upButton = addButton(item, "↑", () => move(position, -1));
      upButton.setAttribute("aria-label", "Move step " + (position + 1) + " up");
      upButton.disabled = position === 0;
      const downButton = addButton(item, "↓", () => move(position, 1));
      downButton.setAttribute("aria-label", "Move step " + (position + 1) + " down");
      downButton.disabled = position === order.length - 1;
    });
  }

  show();
  return () => ({ value: [...order], exactValue: [...order] });
}

/**
 * Adds one answer field and returns a function that reads it.
 */
function addField(parent, field) {
  const row = addElement(parent, "div", "answer-field");
  if (field.label !== "") {
    addElement(row, "span", "answer-label", field.label);
  }
  if (field.type === "choice") {
    return addChoices(row, field);
  }
  if (field.type === "order") {
    return addOrderList(row, field);
  }
  if (field.type === "number") {
    const input = createInput(row, "Answer");
    return () => readInput(input);
  }
  return addMatrixInputs(row, field);
}

/**
 * Adds the question and its answer fields. onSubmit runs when the user
 * presses Enter in a box. Returns a function that reads all answers. It gives
 * { values, exactValues }, or { problem } while something is missing.
 */
export function addQuestion(parent, problem, onSubmit) {
  for (const sentence of problem.prompt) {
    addElement(parent, "p", "problem-text", sentence);
  }
  if (problem.formula) {
    renderFormula(addElement(parent, "div", "formula-block"), problem.formula, true);
  }

  const answers = addElement(parent, "div", "answer-fields");
  const readers = problem.fields.map((field) => addField(answers, field));
  if (problem.fields.some((field) => field.type !== "choice" && field.type !== "order")) {
    addElement(parent, "p", "hint", PRECISION_RULE);
  }
  answers.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      onSubmit();
    }
  });

  return () => {
    const result = joinResults(readers.map((read) => read()));
    if (result.problem) {
      return result;
    }
    return { values: result.value, exactValues: result.exactValue };
  };
}

export function addSolution(parent, problem) {
  const box = addElement(parent, "div", "theorem");
  addElement(box, "h3", "", "Step by step");
  const list = addElement(box, "ol");
  for (const step of problem.steps) {
    addElement(list, "li", "", step);
  }
}

/**
 * Adds the links to the sandbox and to the chapter.
 */
export function addProblemLinks(parent, problem, topicId) {
  if (problem.sandbox !== null) {
    addLink(parent, "button", "Visualize in Sandbox", createSandboxAddress({ ...problem.sandbox, origin: "practice/" + topicId }));
  }
  const { chapter, section } = findSection(problem.place[0], problem.place[1]);
  addLink(parent, "button", "Read: " + section.title, "#/chapters/" + chapter.slug + "/" + section.id);
}
