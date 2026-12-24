// Everything the app needs to remember, in one shared object.

import { interpolateFromIdentity } from "./interpolation.js";
import { createIdentityMatrix, createRotationMatrix, multiplyMatrices } from "./matrix.js";

export const LAYER_NAMES = ["grid", "area", "testVector", "circle", "eigenvectors", "subspaces"];

const DEFAULT_TEST_VECTOR = { x: 2, y: 1 };

// Larger numbers would not fit in the panel. This also limits what a shared
// link can load.
const MAX_NUMBER_SIZE = 10000;

export const state = {
  // The matrix A in the panel is the rotation times baseMatrix.
  // Keeping them apart lets the slider turn any matrix and turn it back.
  baseMatrix: createIdentityMatrix(),
  rotationAngle: 0,

  // The graph shows space part of the way from I to A.
  // A progress of 0 shows the identity I, and 1 shows the full matrix A.
  progress: 1,
  isPlaying: false,

  // What the pointer is dragging: "none", "iHat", "jHat", "testVector" or "view".
  dragTarget: "none",

  testVector: { x: DEFAULT_TEST_VECTOR.x, y: DEFAULT_TEST_VECTOR.y },

  layers: {
    grid: true,
    area: true,
    testVector: false,
    circle: false,
    eigenvectors: false,
    subspaces: false,
  },

  // The open tab, "guide" or "inspector", and the position in the lesson list.
  activeTab: "guide",
  lessonIndex: 0,
};

/**
 * Returns the number, or the closest limit when it is too large.
 */
function limitNumber(value) {
  return Math.min(Math.max(value, -MAX_NUMBER_SIZE), MAX_NUMBER_SIZE);
}

/**
 * Returns the matrix A in the panel, with the slider rotation applied last.
 */
export function getCurrentMatrix() {
  return multiplyMatrices(createRotationMatrix(state.rotationAngle), state.baseMatrix);
}

/**
 * Returns the matrix drawn on the graph, which is on the way from I to A.
 */
export function getDrawnMatrix() {
  return interpolateFromIdentity(getCurrentMatrix(), state.progress);
}

/**
 * Stops the animation and shows the full matrix A.
 */
export function showFullMatrix() {
  state.isPlaying = false;
  state.progress = 1;
}

/**
 * Replaces the matrix and turns the rotation slider back to zero.
 */
export function setMatrix(newMatrix) {
  state.baseMatrix = {
    a: limitNumber(newMatrix.a),
    b: limitNumber(newMatrix.b),
    c: limitNumber(newMatrix.c),
    d: limitNumber(newMatrix.d),
  };
  state.rotationAngle = 0;
  showFullMatrix();
}

/**
 * Turns on the named layers and turns off all others.
 */
export function showOnlyLayers(names) {
  for (const name of LAYER_NAMES) {
    state.layers[name] = names.includes(name);
  }
}

export function setTestVector(point) {
  state.testVector = { x: limitNumber(point.x), y: limitNumber(point.y) };
}

/**
 * Moves the test vector back to its starting place.
 */
export function resetTestVector() {
  setTestVector(DEFAULT_TEST_VECTOR);
}
