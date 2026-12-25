// Copying the objects of the sandbox as LaTeX.

import { createEntryLatex, createMatrixEqualityLatex, createMatrixLatex } from "../number-format.js";
import { multiplyMatrices } from "../math/matrix.js";
import { getCurrentMatrix, state } from "./state.js";

// How long a copy button shows its result, in milliseconds.
const COPY_MESSAGE_DURATION = 1500;

/**
 * Returns the current objects as LaTeX, ready to paste into notes.
 */
export function createModeLatex() {
  const matrix = getCurrentMatrix();
  const createVectorLatex = (vector) =>
    "\\begin{bmatrix} " + createEntryLatex(vector.x) + " \\\\ " + createEntryLatex(vector.y) + " \\end{bmatrix}";

  if (state.mode === "system") {
    return createMatrixLatex(matrix) + " \\mathbf{x} = " + createVectorLatex(state.target);
  }
  if (state.mode === "compose") {
    const product = multiplyMatrices(state.secondMatrix, matrix);
    return createMatrixLatex(state.secondMatrix) + createMatrixLatex(matrix) + " " + createMatrixEqualityLatex(product);
  }
  if (state.mode === "basis") {
    return "P = " + createMatrixLatex(state.basis);
  }
  return createMatrixLatex(matrix);
}

/**
 * Copies text to the clipboard and shows the result on the button.
 */
export async function copyFromButton(button, text) {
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
