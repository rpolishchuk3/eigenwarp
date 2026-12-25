// Everything the sandbox needs to remember, in one shared object.

import { interpolateFromIdentity, interpolateMatrices } from "../math/interpolation.js";
import { createIdentityMatrix, createRotationMatrix, multiplyMatrices } from "../math/matrix.js";

export const LAYER_NAMES = ["grid", "area", "testVector", "circle", "eigenvectors", "subspaces"];
export const MODE_NAMES = ["map", "system", "compose", "basis"];

// Numbers outside these limits are refused, with a message. They would not fit
// in the panel, and squares of them would lose digits.
export const LARGEST_NUMBER = 10000;
export const SMALLEST_NUMBER = 0.000000001;

/**
 * Returns the values the sandbox starts with, except the open mode.
 */
function createStartValues() {
  return {
    // The matrix A in the panel is the rotation times baseMatrix. Keeping them
    // apart lets the slider turn any matrix and turn it back.
    baseMatrix: createIdentityMatrix(),
    rotationAngle: 0,

    // The input vector x, and the target b of the system Ax = b.
    testVector: { x: 2, y: 1 },
    target: { x: 3, y: 2 },

    // The second matrix B. The order "BA" does A first, and "AB" does B first.
    secondMatrix: { a: 1, b: 1, c: 0, d: 1 },
    order: "BA",

    // The matrix P, whose columns are the basis vectors.
    basis: { a: 1, b: -1, c: 1, d: 1 },

    // Shows a system as "column" or "row" picture.
    systemView: "column",

    // What dragging Ax changes: "x" or "A".
    outputDragMode: "x",

    layers: {
      grid: true,
      area: true,
      testVector: true,
      circle: false,
      eigenvectors: false,
      subspaces: false,
    },
  };
}

export const state = {
  mode: "map",

  // The graph shows space on the way from I to A. 0 is I and 1 is A. When two
  // matrices are composed, 2 is the product.
  progress: 1,
  isPlaying: false,

  // The page that opened the sandbox, such as "determinants/signed-area".
  origin: null,

  // While a loaded matrix glides into place: { from, share }. Otherwise null.
  transition: null,

  // The names of the arrow tips under the pointer and in a drag. "view" means
  // that the drag moves the whole graph.
  dragTarget: "none",
  hoverTarget: "none",

  ...createStartValues(),
};

/**
 * Returns true when the sandbox can work with all these numbers.
 */
export function areAllowed(numbers) {
  return numbers.every((number) => {
    const size = Math.abs(number);
    return size === 0 || (size >= SMALLEST_NUMBER && size <= LARGEST_NUMBER);
  });
}

function isAllowedMatrix(matrix) {
  return areAllowed([matrix.a, matrix.b, matrix.c, matrix.d]);
}

/**
 * Returns the matrix A in the panel, with the slider rotation applied last.
 */
export function getCurrentMatrix() {
  // Without a rotation, return the typed numbers without any calculation.
  if (state.rotationAngle === 0) {
    return state.baseMatrix;
  }
  return multiplyMatrices(createRotationMatrix(state.rotationAngle), state.baseMatrix);
}

/**
 * Returns A and B in the order in which they act.
 */
export function getStages() {
  if (state.order === "BA") {
    return [getCurrentMatrix(), state.secondMatrix];
  }
  return [state.secondMatrix, getCurrentMatrix()];
}

/**
 * Returns the matrix that the panel describes, with its name. When two
 * matrices are composed, this is their product and not A alone.
 */
export function getSubject() {
  if (state.mode === "compose") {
    const [first, second] = getStages();
    return { name: state.order, matrix: multiplyMatrices(second, first) };
  }
  return { name: "A", matrix: getCurrentMatrix() };
}

/**
 * Returns the matrix drawn on the graph right now.
 */
export function getDrawnMatrix() {
  const matrix = getAnimatedMatrix();
  if (state.transition !== null) {
    return interpolateMatrices(state.transition.from, matrix, state.transition.share);
  }
  return matrix;
}

/**
 * Returns the matrix at the current point of the Play animation.
 */
function getAnimatedMatrix() {
  if (state.mode === "basis") {
    return state.basis;
  }
  if (state.mode === "system") {
    return getCurrentMatrix();
  }
  if (state.mode === "compose") {
    const [first, second] = getStages();
    const firstMove = interpolateFromIdentity(first, Math.min(state.progress, 1));
    const secondMove = interpolateFromIdentity(second, Math.max(state.progress - 1, 0));
    return multiplyMatrices(secondMove, firstMove);
  }
  return interpolateFromIdentity(getCurrentMatrix(), state.progress);
}

/**
 * Returns the progress at the end of the animation.
 */
export function getFullProgress() {
  if (state.mode === "compose") {
    return 2;
  }
  return 1;
}

/**
 * Stops the animation and shows its end.
 */
export function showFullMatrix() {
  state.isPlaying = false;
  state.transition = null;
  state.progress = getFullProgress();
}

export function setMode(mode) {
  state.mode = mode;
  state.hoverTarget = "none";
  showFullMatrix();
}

/**
 * Replaces A and sets the rotation slider. Like the other functions that set
 * a matrix or vector, it changes nothing when a number is not allowed.
 */
export function setMatrix(newMatrix, rotationAngle = 0) {
  if (isAllowedMatrix(newMatrix)) {
    state.baseMatrix = newMatrix;
    state.rotationAngle = rotationAngle;
    showFullMatrix();
  }
}

export function setSecondMatrix(newMatrix) {
  if (isAllowedMatrix(newMatrix)) {
    state.secondMatrix = newMatrix;
    showFullMatrix();
  }
}

export function setBasis(newMatrix) {
  if (isAllowedMatrix(newMatrix)) {
    state.basis = newMatrix;
  }
}

export function setTestVector(point) {
  if (areAllowed([point.x, point.y])) {
    state.testVector = point;
  }
}

export function setTarget(point) {
  if (areAllowed([point.x, point.y])) {
    state.target = point;
  }
}

/**
 * Turns on the named layers and turns off all others.
 */
export function showOnlyLayers(names) {
  for (const name of LAYER_NAMES) {
    state.layers[name] = names.includes(name);
  }
}

/**
 * Returns a copy of everything that undo brings back.
 */
export function copyState() {
  const { mode, baseMatrix, rotationAngle, testVector, target, secondMatrix, order, basis, systemView } = state;
  return structuredClone({ mode, baseMatrix, rotationAngle, testVector, target, secondMatrix, order, basis, systemView });
}

export function restoreState(copy) {
  Object.assign(state, structuredClone(copy));
  showFullMatrix();
}

/**
 * Goes back to the starting values and keeps the mode.
 */
export function resetState() {
  Object.assign(state, createStartValues());
  showFullMatrix();
}
