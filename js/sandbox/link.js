// Saves the sandbox state in the page address, so a link can share it.
// Example: #/sandbox?mode=map&a=1&b=1&c=0&d=1&x=2&y=1&layers=grid,area
//
// The target b is saved as u and v. B and P hold four numbers each. r is the
// angle of the rotation slider. from is the lesson that opened the sandbox.
// Numbers keep all their digits, and 2/3 is saved as 2/3, so that a link
// never turns a singular matrix into an invertible one.

import { findPage } from "../lesson-links.js";
import { readNumber } from "../math/number-input.js";
import { formatEntry, isEntryExact } from "../number-format.js";
import {
  areAllowed,
  LAYER_NAMES,
  MODE_NAMES,
  setBasis,
  setMatrix,
  setMode,
  setSecondMatrix,
  setTarget,
  setTestVector,
  showOnlyLayers,
  state,
} from "./state.js";

// Safari limits how often a page may change its address, so wait until the
// state has been still for this many milliseconds.
const ADDRESS_UPDATE_DELAY = 400;

// The browser of the visitor keeps the last address, so that the numbers are
// still there on the next day.
const STORAGE_KEY = "eigenwarp-sandbox";

let updateTimer = null;

/**
 * Returns a number as text that gives exactly the same number again.
 */
function createNumberText(value) {
  if (isEntryExact(value)) {
    return formatEntry(value);
  }
  return String(value);
}

function createMatrixText(matrix) {
  return [matrix.a, matrix.b, matrix.c, matrix.d].map(createNumberText).join(",");
}

/**
 * Returns the address of the sandbox with the given objects. Everything
 * except the matrix is optional, and missing objects keep their old value.
 */
export function createSandboxAddress(options) {
  const { matrix, mode = "map", layers, testVector, target, secondMatrix, basis, order, systemView, rotationAngle, origin } = options;
  const parts = ["mode=" + mode];
  for (const name of ["a", "b", "c", "d"]) {
    parts.push(name + "=" + createNumberText(matrix[name]));
  }
  if (rotationAngle) {
    parts.push("r=" + rotationAngle);
  }
  if (testVector) {
    parts.push("x=" + createNumberText(testVector.x), "y=" + createNumberText(testVector.y));
  }
  if (target) {
    parts.push("u=" + createNumberText(target.x), "v=" + createNumberText(target.y));
  }
  if (secondMatrix) {
    parts.push("B=" + createMatrixText(secondMatrix));
  }
  if (basis) {
    parts.push("P=" + createMatrixText(basis));
  }
  if (order) {
    parts.push("order=" + order);
  }
  if (systemView) {
    parts.push("view=" + systemView);
  }
  if (layers) {
    parts.push("layers=" + layers.join(","));
  }
  if (origin) {
    parts.push("from=" + origin);
  }
  return "#/sandbox?" + parts.join("&");
}

/**
 * Returns the current state, with only what its mode needs.
 */
function listCurrentOptions() {
  const options = {
    mode: state.mode,
    matrix: state.baseMatrix,
    rotationAngle: state.rotationAngle,
    layers: LAYER_NAMES.filter((name) => state.layers[name]),
  };
  if (state.mode === "system") {
    options.target = state.target;
    options.systemView = state.systemView;
  } else {
    options.testVector = state.testVector;
  }
  if (state.mode === "compose") {
    options.secondMatrix = state.secondMatrix;
    options.order = state.order;
  }
  if (state.mode === "basis") {
    options.basis = state.basis;
  }
  return options;
}

/**
 * Returns a full link that opens the sandbox in the current state.
 */
export function createLink() {
  return location.origin + location.pathname + createSandboxAddress(listCurrentOptions());
}

/**
 * Keeps the address for the next visit. Some browsers block storage. Then the
 * next visit simply starts fresh.
 */
function storeAddress(address) {
  try {
    localStorage.setItem(STORAGE_KEY, address);
  } catch (error) {
    console.warn("Could not store the sandbox:", error);
  }
}

/**
 * Returns the parameters of the last visit, or null when there are none.
 */
export function readStoredParameters() {
  try {
    const address = localStorage.getItem(STORAGE_KEY);
    if (address !== null) {
      return new URLSearchParams(address.split("?")[1]);
    }
  } catch (error) {
    console.warn("Could not read the sandbox:", error);
  }
  return null;
}

/**
 * Updates the page address once the state stops changing.
 */
export function scheduleAddressUpdate() {
  cancelAddressUpdate();
  updateTimer = setTimeout(() => {
    const address = createSandboxAddress({ ...listCurrentOptions(), origin: state.origin });
    if (address !== location.hash) {
      history.replaceState(null, "", address);
    }
    storeAddress(address);
  }, ADDRESS_UPDATE_DELAY);
}

/**
 * Drops a waiting update, so it cannot overwrite the address of another page.
 */
export function cancelAddressUpdate() {
  clearTimeout(updateTimer);
}

/**
 * Returns the texts as numbers. The result is null when a text is missing, is
 * not a number, or is outside the limits of the sandbox.
 */
function readNumbers(texts) {
  const numbers = [];
  for (const text of texts) {
    const result = readNumber(text || "");
    if (result.problem || !areAllowed([result.value])) {
      return null;
    }
    numbers.push(result.value);
  }
  return numbers;
}

function readMatrix(texts) {
  const numbers = readNumbers(texts);
  if (numbers === null || numbers.length !== 4) {
    return null;
  }
  return { a: numbers[0], b: numbers[1], c: numbers[2], d: numbers[3] };
}

function readVector(texts) {
  const numbers = readNumbers(texts);
  if (numbers === null) {
    return null;
  }
  return { x: numbers[0], y: numbers[1] };
}

/**
 * Returns the angle of the rotation slider, or 0 when it is not valid.
 */
function readAngle(text) {
  const angle = Number(text);
  if (Number.isInteger(angle) && angle >= 0 && angle <= 360) {
    return angle;
  }
  return 0;
}

/**
 * Loads the state from the address. Returns the names of the objects in it
 * that could not be read, so that the page can say so.
 */
export function loadSandboxState(parameters) {
  if (MODE_NAMES.includes(parameters.get("mode"))) {
    setMode(parameters.get("mode"));
  } else if (parameters.has("a")) {
    // Links from older versions have no mode.
    setMode("map");
  }

  // Each entry says which part to read, how, and what to do with the result.
  const angle = readAngle(parameters.get("r"));
  const readers = [
    { name: "A", key: "a", value: readMatrix(["a", "b", "c", "d"].map((name) => parameters.get(name))), use: (matrix) => setMatrix(matrix, angle) },
    { name: "B", key: "B", value: readMatrix((parameters.get("B") || "").split(",")), use: setSecondMatrix },
    { name: "P", key: "P", value: readMatrix((parameters.get("P") || "").split(",")), use: setBasis },
    { name: "x", key: "x", value: readVector([parameters.get("x"), parameters.get("y")]), use: setTestVector },
    { name: "b", key: "u", value: readVector([parameters.get("u"), parameters.get("v")]), use: setTarget },
  ];
  const unreadNames = [];
  for (const reader of readers) {
    if (reader.value !== null) {
      reader.use(reader.value);
    } else if (parameters.has(reader.key)) {
      unreadNames.push(reader.name);
    }
  }

  if (["BA", "AB"].includes(parameters.get("order"))) {
    state.order = parameters.get("order");
  }
  if (["row", "column"].includes(parameters.get("view"))) {
    state.systemView = parameters.get("view");
  }
  if (parameters.has("layers")) {
    showOnlyLayers(parameters.get("layers").split(","));
  }

  // Only addresses of real pages count, because anyone can write a link.
  if (parameters.has("from") && findPage(parameters.get("from")) !== null) {
    state.origin = parameters.get("from");
  } else if (parameters.has("a")) {
    state.origin = null;
  }
  return unreadNames;
}
