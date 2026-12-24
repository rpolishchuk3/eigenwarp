// Saves the sandbox state in the page address, so a link can share it.
// Example: #/sandbox?a=1&b=1&c=0&d=1&x=2&y=1&layers=grid,area&tab=guide

import { LESSONS } from "./lessons.js";
import { getCurrentMatrix, LAYER_NAMES, setMatrix, showOnlyLayers, state } from "./state.js";

// Safari limits how often a page may change its address, so wait until the
// state has been still for this many milliseconds.
const ADDRESS_UPDATE_DELAY = 400;

// Ignore larger numbers from a link, because they would break the drawing.
const MAX_LINK_NUMBER = 1000;

let updateTimer = null;

/**
 * Returns a number with at most six decimals, which keeps links short.
 */
function shortenNumber(value) {
  return Number(value.toFixed(6));
}

/**
 * Returns the address of the sandbox with the given matrix.
 * The test vector is optional.
 */
export function createSandboxAddress({ matrix, layers, testVector }) {
  const parts = [
    "a=" + shortenNumber(matrix.a),
    "b=" + shortenNumber(matrix.b),
    "c=" + shortenNumber(matrix.c),
    "d=" + shortenNumber(matrix.d),
    "layers=" + layers.join(","),
    "tab=inspector",
  ];
  if (testVector) {
    parts.push("x=" + shortenNumber(testVector.x), "y=" + shortenNumber(testVector.y));
  }
  return "#/sandbox?" + parts.join("&");
}

/**
 * Returns the address of the current sandbox state.
 */
function createCurrentAddress() {
  const visibleLayers = LAYER_NAMES.filter((name) => state.layers[name]);
  const address = createSandboxAddress({
    matrix: getCurrentMatrix(),
    layers: visibleLayers,
    testVector: state.testVector,
  });
  const lesson = LESSONS[state.lessonIndex].id;
  return address.replace("tab=inspector", "tab=" + state.activeTab + "&lesson=" + lesson);
}

/**
 * Returns a full link that opens the sandbox in the current state.
 */
export function createLink() {
  return location.origin + location.pathname + createCurrentAddress();
}

/**
 * Updates the page address once the state stops changing.
 */
export function scheduleAddressUpdate() {
  cancelAddressUpdate();
  updateTimer = setTimeout(() => {
    const address = createCurrentAddress();
    if (address !== location.hash) {
      history.replaceState(null, "", address);
    }
  }, ADDRESS_UPDATE_DELAY);
}

/**
 * Drops a waiting update, so it cannot overwrite the address of another page.
 */
export function cancelAddressUpdate() {
  clearTimeout(updateTimer);
}

/**
 * Reads several numbers from the link.
 * Returns null when any of them is missing or not usable.
 */
function readNumbers(parameters, names) {
  const numbers = {};
  for (const name of names) {
    const text = parameters.get(name);
    const value = Number(text);
    if (text === null || text === "" || !Number.isFinite(value) || Math.abs(value) > MAX_LINK_NUMBER) {
      return null;
    }
    numbers[name] = value;
  }
  return numbers;
}

/**
 * Loads the state from the address. Unknown or broken parts are skipped.
 */
export function loadSandboxState(parameters) {
  const matrix = readNumbers(parameters, ["a", "b", "c", "d"]);
  if (matrix !== null) {
    setMatrix(matrix);
  }

  const testVector = readNumbers(parameters, ["x", "y"]);
  if (testVector !== null) {
    state.testVector = testVector;
  }

  if (parameters.has("layers")) {
    showOnlyLayers(parameters.get("layers").split(","));
  }

  const tab = parameters.get("tab");
  if (tab === "guide" || tab === "inspector") {
    state.activeTab = tab;
  }

  const lessonIndex = LESSONS.findIndex((lesson) => lesson.id === parameters.get("lesson"));
  if (lessonIndex !== -1) {
    state.lessonIndex = lessonIndex;
  }
}
