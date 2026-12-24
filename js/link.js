// Keeps the current state in the page address, so a link can share it.
// Example: #a=1&b=1&c=0&d=1&x=2&y=1&layers=grid,area&tab=guide&lesson=basis

import { LESSONS } from "./lessons.js";
import { requestRender } from "./render-loop.js";
import { getCurrentMatrix, LAYER_NAMES, setMatrix, showOnlyLayers, state } from "./state.js";

// Safari limits how often a page may change its address, so wait until the
// state has been still for this many milliseconds.
const ADDRESS_UPDATE_DELAY = 400;

// Ignore larger numbers from a link, because they would break the drawing.
const MAX_LINK_NUMBER = 1000;

let updateTimer = null;

/**
 * Returns the current state as the part of the address after the # sign.
 */
function createHash() {
  const matrix = getCurrentMatrix();
  const visibleLayers = LAYER_NAMES.filter((name) => state.layers[name]);

  // Rounding to six decimals keeps the link short and the matrix accurate.
  const parts = [
    "a=" + Number(matrix.a.toFixed(6)),
    "b=" + Number(matrix.b.toFixed(6)),
    "c=" + Number(matrix.c.toFixed(6)),
    "d=" + Number(matrix.d.toFixed(6)),
    "x=" + state.testVector.x,
    "y=" + state.testVector.y,
    "layers=" + visibleLayers.join(","),
    "tab=" + state.activeTab,
    "lesson=" + LESSONS[state.lessonIndex].id,
  ];
  return "#" + parts.join("&");
}

/**
 * Returns a full link that opens the app in the current state.
 */
export function createLink() {
  return location.origin + location.pathname + createHash();
}

/**
 * Updates the page address once the state stops changing.
 */
export function scheduleAddressUpdate() {
  clearTimeout(updateTimer);
  updateTimer = setTimeout(() => {
    const hash = createHash();
    if (hash !== location.hash) {
      history.replaceState(null, "", hash);
    }
  }, ADDRESS_UPDATE_DELAY);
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
 * Loads the state from the page address. Unknown or broken parts are skipped.
 */
function loadStateFromAddress() {
  const parameters = new URLSearchParams(location.hash.slice(1));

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

/**
 * Loads the state from the address now and whenever the user changes it.
 */
export function connectLink() {
  loadStateFromAddress();
  window.addEventListener("hashchange", () => {
    loadStateFromAddress();
    requestRender();
  });
}
