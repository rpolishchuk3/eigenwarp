// The top of the panel: the mode, the buttons and the presets.

import { createCourseMenu } from "../course-menu.js";
import { findPage } from "../lesson-links.js";
import { showSentences } from "../math-text.js";
import { areFractionsChosen, setFractionsShown } from "../number-format.js";
import { areMatricesClose, createIdentityMatrix } from "../math/matrix.js";
import { createMenu } from "../menu.js";
import { requestRender } from "../render-loop.js";
import { createSegments } from "../segments.js";
import { copyFromButton, createModeLatex } from "./copy.js";
import { canRedo, canUndo, redo, undo } from "./history.js";
import { createLink } from "./link.js";
import { describeMode } from "./mode-facts.js";
import { createModeOptions, updateModeOptions } from "./mode-options.js";
import { createObjectEditors, updateObjects } from "./objects.js";
import { glideFrom } from "./playback.js";
import { findFirstPreset, findPreset, isPresetInTrack, listPresetGroups } from "./presets.js";
import {
  getCurrentMatrix,
  getDrawnMatrix,
  resetState,
  setBasis,
  setMatrix,
  setMode,
  setSecondMatrix,
  setTarget,
  setTestVector,
  showOnlyLayers,
  state,
} from "./state.js";

const MODES = [
  { value: "map", name: "Map $A\\mathbf{x}$" },
  { value: "system", name: "System $A\\mathbf{x} = \\mathbf{b}$" },
  { value: "compose", name: "Compose $BA$" },
  { value: "basis", name: "Basis $P$" },
];

// The chapter section that explains each mode, used until a preset is chosen.
const MODE_PAGES = {
  map: "transformations/linear-maps",
  system: "systems/two-pictures",
  compose: "transformations/composition",
  basis: "vector-spaces/change-of-basis",
};

// The preset that opens with a mode while A is still the identity.
const MODE_EXAMPLES = {
  system: "One solution",
  compose: "Order matters, BA ≠ AB",
  basis: "A slanted basis",
};

const modeFacts = document.getElementById("mode-facts");
const chapterLink = document.getElementById("chapter-link");
const undoButton = document.getElementById("undo-button");
const redoButton = document.getElementById("redo-button");
const fractionsButton = document.getElementById("fractions-button");

let markMode = null;
let presetMenu = null;
let fitGraph = () => {};
let chosenPreset = null;

/**
 * Loads a preset. The matrix on the graph glides to the new one.
 */
function loadPreset(preset) {
  chosenPreset = preset;
  state.origin = null;
  const oldMatrix = getDrawnMatrix();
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
  glideFrom(oldMatrix);
  fitGraph();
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

  // Both of these modes are about what happens to x, so it has to be visible.
  if (mode === "compose" || mode === "basis") {
    state.layers.testVector = true;
  }
  fitGraph();
}

/**
 * Forgets the open preset, because a link or a reset replaced its matrix.
 */
export function forgetPreset() {
  chosenPreset = null;
  presetMenu.setValue(null);
}

/**
 * Links to the lesson that opened the sandbox. Without one, it links to the
 * lesson about the open preset or mode.
 */
function updateChapterLink() {
  if (state.origin !== null) {
    const page = findPage(state.origin);
    chapterLink.href = page.address;
    chapterLink.textContent = "← Back to " + page.title;
    return;
  }
  let name = MODE_PAGES[state.mode];
  if (chosenPreset !== null) {
    name = chosenPreset.place.join("/");
  }
  const page = findPage(name);
  chapterLink.href = page.address;
  chapterLink.textContent = "Read: " + page.title;
}

/**
 * Goes one step back or forward and shows the result.
 */
function travel(changeState) {
  const oldMatrix = getDrawnMatrix();
  changeState();
  forgetPreset();
  glideFrom(oldMatrix);
  fitGraph();
}

/**
 * Undoes with Ctrl+Z or Cmd+Z, and redoes with the Shift key as well.
 */
export function handleUndoKeys(event) {
  if (event.key.toLowerCase() !== "z" || !(event.ctrlKey || event.metaKey)) {
    return;
  }
  // A box with a problem keeps the browser's own undo for its text.
  if (event.target.getAttribute && event.target.getAttribute("aria-invalid") === "true") {
    return;
  }
  event.preventDefault();
  if (event.shiftKey) {
    travel(redo);
  } else {
    travel(undo);
  }
}

/**
 * Updates the top of the panel to match the state.
 */
export function updateWorkbench() {
  markMode(state.mode);
  updateObjects();
  updateModeOptions();

  showSentences(modeFacts, describeMode());
  fractionsButton.setAttribute("aria-pressed", String(areFractionsChosen()));

  undoButton.disabled = !canUndo();
  redoButton.disabled = !canRedo();
  updateChapterLink();
}

/**
 * Builds the controls. onChange fits the graph to the new numbers.
 */
export function connectWorkbench(onChange) {
  fitGraph = onChange;
  markMode = createSegments(document.getElementById("mode-bar"), "Mode", MODES, handleModeChoice);
  createObjectEditors();
  createModeOptions();

  createCourseMenu(document.getElementById("sandbox-course-menu"));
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
    const oldMatrix = getDrawnMatrix();
    resetState();
    forgetPreset();
    glideFrom(oldMatrix);
    fitGraph();
  });
  undoButton.addEventListener("click", () => travel(undo));
  redoButton.addEventListener("click", () => travel(redo));
}
