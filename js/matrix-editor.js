// The four matrix boxes and the buttons under them.

import { convertFractionToNumber, parseFraction } from "./fraction.js";
import { createLink } from "./link.js";
import { areFractionsChosen, createMatrixLatex, formatDecimal, formatNumber } from "./math-text.js";
import { requestRender } from "./render-loop.js";
import { getCurrentMatrix, setMatrix } from "./state.js";

// How long a copy button shows its result, in milliseconds.
const COPY_MESSAGE_DURATION = 1500;

const MATRIX_ENTRY_NAMES = ["a", "b", "c", "d"];
const matrixInputs = {
  a: document.getElementById("matrix-a"),
  b: document.getElementById("matrix-b"),
  c: document.getElementById("matrix-c"),
  d: document.getElementById("matrix-d"),
};

// The matrix box the user is typing in, or null when there is none.
let inputBeingEdited = null;

/**
 * Returns true when all four entries are whole numbers after rounding.
 */
function hasOnlyWholeNumbers(matrix) {
  for (const entryName of MATRIX_ENTRY_NAMES) {
    const roundedEntry = Number(formatDecimal(matrix[entryName]));
    if (!Number.isInteger(roundedEntry)) {
      return false;
    }
  }
  return true;
}

/**
 * Shows the current matrix in the four input boxes.
 */
export function updateMatrixInputs(matrix) {
  const showWholeNumbers = hasOnlyWholeNumbers(matrix);

  for (const entryName of MATRIX_ENTRY_NAMES) {
    const input = matrixInputs[entryName];

    // Leave the box being typed in alone, or it would erase "1." or "-".
    if (input !== inputBeingEdited) {
      let text = formatNumber(matrix[entryName]);

      // Always show two decimals so the digits line up and do not jump.
      if (!showWholeNumbers && !areFractionsChosen()) {
        text = Number(text).toFixed(2);
      }
      input.value = text;
    }
  }
}

/**
 * Changes one matrix entry to the number typed in its box.
 */
function handleMatrixInput(entryName) {
  const input = matrixInputs[entryName];
  inputBeingEdited = input;

  // An empty or unfinished number such as "-" or "1/" gives null. Wait for
  // more typing.
  const fraction = parseFraction(input.value);
  if (fraction === null) {
    return;
  }

  const newMatrix = getCurrentMatrix();
  newMatrix[entryName] = convertFractionToNumber(fraction);
  setMatrix(newMatrix);
  requestRender();
}

/**
 * Changes an entry by 0.1 with the up and down arrow keys.
 */
function handleMatrixKey(event, entryName) {
  let change = 0;
  if (event.key === "ArrowUp") {
    change = 0.1;
  } else if (event.key === "ArrowDown") {
    change = -0.1;
  } else {
    return;
  }

  // Keep the cursor from jumping to the start or end of the text.
  event.preventDefault();
  inputBeingEdited = null;
  const newMatrix = getCurrentMatrix();
  newMatrix[entryName] = Math.round((newMatrix[entryName] + change) * 100) / 100;
  setMatrix(newMatrix);
  requestRender();
}

/**
 * Shows the real matrix value again when the user leaves a box.
 */
function handleMatrixInputBlur() {
  inputBeingEdited = null;
  requestRender();
}

/**
 * Copies text to the clipboard and shows the result on the button.
 */
async function copyFromButton(button, text) {
  const normalText = button.dataset.text;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
  } catch (error) {
    // The browser can refuse access to the clipboard.
    console.error("Could not copy:", error);
    button.textContent = "Copy failed";
  }

  setTimeout(() => {
    button.textContent = normalText;
  }, COPY_MESSAGE_DURATION);
}

export function connectMatrixEditor() {
  for (const entryName of MATRIX_ENTRY_NAMES) {
    const input = matrixInputs[entryName];
    input.addEventListener("input", () => handleMatrixInput(entryName));
    input.addEventListener("keydown", (event) => handleMatrixKey(event, entryName));
    input.addEventListener("blur", handleMatrixInputBlur);
  }

  const latexButton = document.getElementById("copy-latex-button");
  latexButton.addEventListener("click", () => copyFromButton(latexButton, createMatrixLatex(getCurrentMatrix())));

  const linkButton = document.getElementById("copy-link-button");
  linkButton.addEventListener("click", () => copyFromButton(linkButton, createLink()));
}
