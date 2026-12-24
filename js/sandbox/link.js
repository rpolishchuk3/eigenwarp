// Saves the sandbox state in the page address, so a link can share it.
// Example: #/sandbox?mode=map&a=1&b=1&c=0&d=1&x=2&y=1&layers=grid,area
//
// The target b is saved as u and v. B and P hold four numbers each.

import {
  getCurrentMatrix,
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

let updateTimer = null;

/**
 * Returns a number with at most six decimals, which keeps links short.
 */
function shortenNumber(value) {
  return Number(value.toFixed(6));
}

function createMatrixText(matrix) {
  return [matrix.a, matrix.b, matrix.c, matrix.d].map(shortenNumber).join(",");
}

/**
 * Returns the address of the sandbox with the given objects. Everything
 * except the matrix is optional, and missing objects keep their old value.
 */
export function createSandboxAddress(options) {
  const { matrix, mode = "map", layers, testVector, target, secondMatrix, basis, order, systemView } = options;
  const parts = ["mode=" + mode];
  for (const name of ["a", "b", "c", "d"]) {
    parts.push(name + "=" + shortenNumber(matrix[name]));
  }
  if (testVector) {
    parts.push("x=" + shortenNumber(testVector.x), "y=" + shortenNumber(testVector.y));
  }
  if (target) {
    parts.push("u=" + shortenNumber(target.x), "v=" + shortenNumber(target.y));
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
  return "#/sandbox?" + parts.join("&");
}

/**
 * Returns the address of the current state, with only what its mode needs.
 */
function createCurrentAddress() {
  const options = {
    mode: state.mode,
    matrix: getCurrentMatrix(),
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
  return createSandboxAddress(options);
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
 * Returns the texts as numbers, or null when any of them is missing or not a
 * normal number. js/sandbox/state.js limits their size.
 */
function readNumbers(texts) {
  const numbers = [];
  for (const text of texts) {
    if (text === null || text === "" || !Number.isFinite(Number(text))) {
      return null;
    }
    numbers.push(Number(text));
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
 * Loads the state from the address. Unknown or broken parts are skipped.
 */
export function loadSandboxState(parameters) {
  if (MODE_NAMES.includes(parameters.get("mode"))) {
    setMode(parameters.get("mode"));
  } else if (parameters.has("a")) {
    // Links from older versions have no mode.
    setMode("map");
  }

  // Each entry says how to read a value and what to do with it.
  const readers = [
    { value: readMatrix(["a", "b", "c", "d"].map((name) => parameters.get(name))), use: setMatrix },
    { value: readMatrix((parameters.get("B") || "").split(",")), use: setSecondMatrix },
    { value: readMatrix((parameters.get("P") || "").split(",")), use: setBasis },
    { value: readVector([parameters.get("x"), parameters.get("y")]), use: setTestVector },
    { value: readVector([parameters.get("u"), parameters.get("v")]), use: setTarget },
  ];
  for (const reader of readers) {
    if (reader.value !== null) {
      reader.use(reader.value);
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
}
