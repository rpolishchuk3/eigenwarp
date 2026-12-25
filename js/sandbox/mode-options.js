// The options that belong to one mode, such as the order of A and B.

import { renderTextWithMath } from "../math-text.js";
import { invertMatrix } from "../math/matrix.js";
import { createSegments } from "../segments.js";
import { speakText } from "../spoken-math.js";
import { playFromStart } from "./playback.js";
import { getCurrentMatrix, setSecondMatrix, showFullMatrix, state } from "./state.js";

const modeOptions = document.getElementById("mode-options");

// For each mode, a function that marks the chosen button.
const modeControls = {};

/**
 * Adds a row of options for one mode, with a short text in front.
 */
function addModeOption(mode, text, choices, onChoose) {
  const row = document.createElement("div");
  row.className = "mode-option";
  row.dataset.mode = mode;
  const label = document.createElement("span");
  renderTextWithMath(label, text);
  row.append(label);
  modeOptions.append(row);
  modeControls[mode] = createSegments(row, speakText(text), choices, onChoose);
  return row;
}

export function createModeOptions() {
  addModeOption(
    "map",
    "Dragging $A\\mathbf{x}$ changes",
    [{ value: "x", name: "$\\mathbf{x}$" }, { value: "A", name: "$A$" }],
    (value) => { state.outputDragMode = value; }
  );
  addModeOption(
    "system",
    "Show",
    [{ value: "column", name: "Columns" }, { value: "row", name: "Rows" }],
    (value) => { state.systemView = value; }
  );
  const orderRow = addModeOption(
    "compose",
    "Order",
    [{ value: "BA", name: "$B(A\\mathbf{x})$" }, { value: "AB", name: "$A(B\\mathbf{x})$" }],
    (value) => {
      state.order = value;
      showFullMatrix();
    }
  );

  const inverseButton = document.createElement("button");
  inverseButton.type = "button";
  inverseButton.id = "inverse-button";
  renderTextWithMath(inverseButton, "Set $B = A^{-1}$");
  inverseButton.setAttribute("aria-label", "Set B to the inverse of A");
  inverseButton.addEventListener("click", () => {
    setSecondMatrix(invertMatrix(getCurrentMatrix()));
    playFromStart();
  });
  orderRow.append(inverseButton);
}

/**
 * Shows the options of the open mode and marks the current choices.
 */
export function updateModeOptions() {
  for (const row of modeOptions.children) {
    row.hidden = row.dataset.mode !== state.mode;
  }
  modeOptions.hidden = state.mode === "basis";
  modeControls.map(state.outputDragMode);
  modeControls.system(state.systemView);
  modeControls.compose(state.order);
  document.getElementById("inverse-button").disabled = invertMatrix(getCurrentMatrix()) === null;
}
