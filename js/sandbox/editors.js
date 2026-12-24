// The number boxes for matrices and vectors in the panel.

import { convertFractionToNumber, parseFraction } from "../math/fraction.js";
import { areFractionsChosen, formatDecimal, formatNumber, renderFormula, renderTextWithMath } from "../math-text.js";
import { requestRender } from "../render-loop.js";

const ARROW_KEY_STEP = 0.1;

function addPart(parent, tagName, className) {
  const element = document.createElement(tagName);
  element.className = className;
  parent.append(element);
  return element;
}

/**
 * Adds a grid of number boxes between two brackets.
 *
 * options.id        start of the id of every box, such as "matrix"
 * options.symbol    LaTeX in front of the brackets
 * options.names     the names of the entries, row by row
 * options.columns   [{ header, className }], where the header is LaTeX
 * options.read      function that returns an object with all entries
 * options.write     function that stores such an object
 *
 * Returns { element, update }. update shows the stored numbers.
 */
export function createEditor(parent, options) {
  const { id, symbol, names, columns, read, write } = options;
  const element = addPart(parent, "div", "editor");
  renderFormula(addPart(element, "span", "editor-symbol"), symbol + " =");
  const grid = addPart(element, "div", "matrix");
  grid.style.gridTemplateColumns = "repeat(" + columns.length + ", var(--entry-width))";

  for (const column of columns) {
    const header = addPart(grid, "span", "column-header " + column.className);
    if (column.header) {
      renderFormula(header, column.header);
    }
  }

  // The box being typed in, or null. Its text is left alone, because an
  // update would erase "1." or "-".
  let inputBeingEdited = null;

  const inputs = names.map((name, index) => {
    const input = addPart(grid, "input", "");
    input.id = id + "-" + name;
    input.type = "text";
    input.autocomplete = "off";
    input.maxLength = 12;
    const row = Math.floor(index / columns.length) + 1;
    const column = (index % columns.length) + 1;
    input.setAttribute("aria-label", options.label + ", row " + row + ", column " + column);

    input.addEventListener("input", () => {
      inputBeingEdited = input;
      // An unfinished number such as "-" or "1/" gives null. Wait for more.
      const fraction = parseFraction(input.value);
      if (fraction !== null) {
        write({ ...read(), [name]: convertFractionToNumber(fraction) });
        requestRender();
      }
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
        return;
      }
      let change = ARROW_KEY_STEP;
      if (event.key === "ArrowDown") {
        change = -ARROW_KEY_STEP;
      }
      // Keep the cursor from jumping to the start or end of the text.
      event.preventDefault();
      inputBeingEdited = null;
      write({ ...read(), [name]: Number((read()[name] + change).toFixed(2)) });
      requestRender();
    });
    input.addEventListener("blur", () => {
      inputBeingEdited = null;
      requestRender();
    });
    return input;
  });

  function update() {
    const values = read();

    // Use two decimals everywhere as soon as one number needs them, so that
    // the digits line up and do not jump.
    const needsDecimals = names.some((name) => !Number.isInteger(Number(formatDecimal(values[name]))));
    names.forEach((name, index) => {
      if (inputs[index] === inputBeingEdited) {
        return;
      }
      let text = formatNumber(values[name]);
      if (needsDecimals && !areFractionsChosen()) {
        text = Number(text).toFixed(2);
      }
      inputs[index].value = text;
    });
  }

  return { element: element, update: update };
}

/**
 * Adds a row of buttons of which exactly one is pressed.
 * choices is a list of { value, name }, where the name may contain LaTeX.
 *
 * Returns a function that marks the button of the given value.
 */
export function createSegments(parent, label, choices, onChoose) {
  const group = addPart(parent, "div", "segments");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", label);
  const buttons = choices.map((choice) => {
    const button = addPart(group, "button", "");
    button.type = "button";
    renderTextWithMath(button, choice.name);
    button.addEventListener("click", () => {
      onChoose(choice.value);
      requestRender();
    });
    return button;
  });

  return (value) => {
    buttons.forEach((button, index) => button.setAttribute("aria-pressed", String(choices[index].value === value)));
  };
}
