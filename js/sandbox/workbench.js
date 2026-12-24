// The top of the panel: the mode, the number boxes, the buttons and presets.

import { findSection } from "../chapters/index.js";
import {
  areFractionsChosen,
  createMatrixLatex,
  createNumberLatex,
  renderTextWithMath,
  setFractionsShown,
  showSentences,
} from "../math-text.js";
import { areMatricesClose, createIdentityMatrix, invertMatrix, multiplyMatrices } from "../matrix.js";
import { createMenu } from "../menu.js";
import { requestRender } from "../render-loop.js";
import { createEditor, createSegments } from "./editors.js";
import { createLink } from "./link.js";
import { describeMode } from "./mode-facts.js";
import { playFromStart } from "./playback.js";
import { findFirstPreset, findPreset, isPresetInTrack, listPresetGroups } from "./presets.js";
import {
  getCurrentMatrix,
  resetState,
  setBasis,
  setMatrix,
  setMode,
  setSecondMatrix,
  setTarget,
  setTestVector,
  showFullMatrix,
  showOnlyLayers,
  state,
} from "./state.js";

// How long a copy button shows its result, in milliseconds.
const COPY_MESSAGE_DURATION = 1500;

const MODES = [
  { value: "map", name: "Map $A\\mathbf{x}$" },
  { value: "system", name: "System $A\\mathbf{x} = \\mathbf{b}$" },
  { value: "compose", name: "Compose $BA$" },
  { value: "basis", name: "Basis $P$" },
];

// The chapter section that explains each mode, used until a preset is chosen.
const MODE_PLACES = {
  map: ["transformations", "linear-maps"],
  system: ["systems", "two-pictures"],
  compose: ["transformations", "composition"],
  basis: ["vector-spaces", "change-of-basis"],
};

// The preset that opens with a mode while A is still the identity.
const MODE_EXAMPLES = {
  system: "One solution",
  compose: "Order matters, BA ≠ AB",
  basis: "A slanted basis",
};

const modeOptions = document.getElementById("mode-options");
const modeFacts = document.getElementById("mode-facts");
const chapterLink = document.getElementById("chapter-link");
const fractionsButton = document.getElementById("fractions-button");

const editors = [];
let markMode = null;
let modeControls = {};
let presetMenu = null;
let chosenPreset = null;

/**
 * Adds an editor that is only visible in some modes.
 */
function addEditor(modes, options) {
  const editor = createEditor(document.getElementById("editors"), options);
  editors.push({ ...editor, modes: modes });
}

function createEditors() {
  const matrixNames = ["a", "b", "c", "d"];
  const mapColumns = [
    { header: "\\hat{\\imath}", className: "i-hat-value" },
    { header: "\\hat{\\jmath}", className: "j-hat-value" },
  ];

  addEditor(["map", "system", "compose", "basis"], {
    id: "matrix",
    label: "Matrix A",
    symbol: "A",
    names: matrixNames,
    columns: mapColumns,
    read: getCurrentMatrix,
    write: setMatrix,
  });
  addEditor(["compose"], {
    id: "second",
    label: "Matrix B",
    symbol: "B",
    names: matrixNames,
    columns: mapColumns,
    read: () => state.secondMatrix,
    write: setSecondMatrix,
  });
  addEditor(["basis"], {
    id: "basis",
    label: "Matrix P",
    symbol: "P",
    names: matrixNames,
    columns: [
      { header: "\\mathbf{b}_1", className: "i-hat-value" },
      { header: "\\mathbf{b}_2", className: "j-hat-value" },
    ],
    read: () => state.basis,
    write: setBasis,
  });
  addEditor(["map", "compose", "basis"], {
    id: "vector",
    label: "Vector x",
    symbol: "\\mathbf{x}",
    names: ["x", "y"],
    columns: [{ header: "", className: "input-vector-value" }],
    read: () => state.testVector,
    write: setTestVector,
  });
  addEditor(["system"], {
    id: "target",
    label: "Vector b",
    symbol: "\\mathbf{b}",
    names: ["x", "y"],
    columns: [{ header: "", className: "target-value" }],
    read: () => state.target,
    write: setTarget,
  });
}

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
  modeControls[mode] = createSegments(row, text.replaceAll("$", ""), choices, onChoose);
  return row;
}

function createModeOptions() {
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
  inverseButton.addEventListener("click", () => {
    setSecondMatrix(invertMatrix(getCurrentMatrix()));
    playFromStart();
  });
  orderRow.append(inverseButton);
}

/**
 * Loads a preset and plays it.
 */
function loadPreset(preset) {
  chosenPreset = preset;
  const toMatrix = (entries) => ({ a: entries[0], b: entries[1], c: entries[2], d: entries[3] });

  resetState();
  setMode(preset.mode || "map");
  setMatrix(toMatrix(preset.matrix));
  if (preset.secondMatrix) {
    setSecondMatrix(toMatrix(preset.secondMatrix));
  }
  if (preset.basis) {
    setBasis(toMatrix(preset.basis));
  }
  if (preset.testVector) {
    setTestVector({ x: preset.testVector[0], y: preset.testVector[1] });
  }
  if (preset.target) {
    setTarget({ x: preset.target[0], y: preset.target[1] });
  }
  if (preset.systemView) {
    state.systemView = preset.systemView;
  }
  if (preset.layers) {
    showOnlyLayers(preset.layers);
  }
  playFromStart();
}

/**
 * Shows only the presets of the chosen course. If the open preset belongs to
 * another course, the first one of the new course is loaded.
 */
export function updatePresets(canLoadPreset) {
  presetMenu.setGroups(listPresetGroups());
  if (canLoadPreset && (chosenPreset === null || !isPresetInTrack(chosenPreset))) {
    loadPreset(findFirstPreset());
    presetMenu.setValue(chosenPreset.name);
  }
}

/**
 * Opens a mode and keeps the matrix A. With the identity matrix there would
 * be nothing to see, so it loads an example instead.
 */
function handleModeChoice(mode) {
  const isIdentity = areMatricesClose(getCurrentMatrix(), createIdentityMatrix());
  if (isIdentity && MODE_EXAMPLES[mode]) {
    loadPreset(findPreset(MODE_EXAMPLES[mode]));
    presetMenu.setValue(MODE_EXAMPLES[mode]);
    return;
  }
  setMode(mode);
  forgetPreset();
}

/**
 * Forgets the open preset, because a link or a reset replaced its matrix.
 */
export function forgetPreset() {
  chosenPreset = null;
  presetMenu.setValue(null);
}

/**
 * Returns the current objects as LaTeX, ready to paste into notes.
 */
function createModeLatex() {
  const matrix = getCurrentMatrix();
  const createVectorLatex = (vector) =>
    "\\begin{bmatrix} " + createNumberLatex(vector.x) + " \\\\ " + createNumberLatex(vector.y) + " \\end{bmatrix}";

  if (state.mode === "system") {
    return createMatrixLatex(matrix) + " \\mathbf{x} = " + createVectorLatex(state.target);
  }
  if (state.mode === "compose") {
    const product = multiplyMatrices(state.secondMatrix, matrix);
    return createMatrixLatex(state.secondMatrix) + createMatrixLatex(matrix) + " = " + createMatrixLatex(product);
  }
  if (state.mode === "basis") {
    return "P = " + createMatrixLatex(state.basis);
  }
  return createMatrixLatex(matrix);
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

/**
 * Updates the top of the panel to match the state.
 */
export function updateWorkbench() {
  markMode(state.mode);
  for (const editor of editors) {
    editor.element.hidden = !editor.modes.includes(state.mode);
    editor.update();
  }

  for (const row of modeOptions.children) {
    row.hidden = row.dataset.mode !== state.mode;
  }
  modeOptions.hidden = state.mode === "basis";
  modeControls.map(state.outputDragMode);
  modeControls.system(state.systemView);
  modeControls.compose(state.order);
  document.getElementById("inverse-button").disabled = invertMatrix(getCurrentMatrix()) === null;

  showSentences(modeFacts, describeMode());
  fractionsButton.setAttribute("aria-pressed", String(areFractionsChosen()));

  let place = MODE_PLACES[state.mode];
  if (chosenPreset !== null) {
    place = chosenPreset.place;
  }
  const { chapter, section } = findSection(place[0], place[1]);
  chapterLink.href = "#/chapters/" + chapter.slug + "/" + section.id;
  chapterLink.textContent = "Read: " + section.title + " ↗";
}

/**
 * Builds the controls. onReset goes back to the starting view.
 */
export function connectWorkbench(onReset) {
  markMode = createSegments(document.getElementById("mode-bar"), "Mode", MODES, handleModeChoice);
  createEditors();
  createModeOptions();

  presetMenu = createMenu(document.getElementById("preset-menu"), {
    label: "Preset",
    placeholder: "Choose a preset…",
    groups: listPresetGroups(),
    value: null,
    onChoose: (name) => loadPreset(findPreset(name)),
  });

  const latexButton = document.getElementById("copy-latex-button");
  latexButton.addEventListener("click", () => copyFromButton(latexButton, createModeLatex()));
  const linkButton = document.getElementById("copy-link-button");
  linkButton.addEventListener("click", () => copyFromButton(linkButton, createLink()));

  fractionsButton.addEventListener("click", () => {
    setFractionsShown(!areFractionsChosen());
    requestRender();
  });
  document.getElementById("reset-button").addEventListener("click", () => {
    resetState();
    forgetPreset();
    onReset();
  });
}
