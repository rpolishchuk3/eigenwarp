// The arrow tips that can be dragged in each mode, and what a drag changes.

import { transformPoint } from "../math/matrix.js";
import { calculateRank } from "../math/subspaces.js";
import { findClosestImage, findPreimage, solveSystem, steerMatrix } from "../math/system.js";
import { isZeroVector } from "../math/vector.js";
import {
  getCurrentMatrix,
  getDrawnMatrix,
  LARGEST_NUMBER,
  setBasis,
  setMatrix,
  setTarget,
  setTestVector,
  showFullMatrix,
  SMALLEST_NUMBER,
  state,
} from "./state.js";

// What screen readers call the arrow tips.
const COLUMN_TITLES = ["First column of A", "Second column of A"];
const BASIS_TITLES = ["Basis vector b1", "Basis vector b2"];

// Numbers that are calculated in a drag keep this many digits. So the boxes
// can show them in full, and the picture still matches them.
const DRAG_DIGITS = 4;

function shorten(value) {
  const shortValue = Number(value.toPrecision(DRAG_DIGITS));

  // The sandbox does not allow such tiny numbers, and nobody could see them.
  if (Math.abs(shortValue) < SMALLEST_NUMBER) {
    return 0;
  }
  return shortValue;
}

/**
 * Moves the tip of Ax. By default A stays and x follows. With isSteering, x
 * stays and A follows.
 */
function moveOutput(point, isSteering) {
  const matrix = getCurrentMatrix();
  if (isSteering || state.outputDragMode === "A") {
    if (!isZeroVector(state.testVector)) {
      const steered = steerMatrix(matrix, state.testVector, point);
      setMatrix({ a: shorten(steered.a), b: shorten(steered.b), c: shorten(steered.c), d: shorten(steered.d) });
    }
    return;
  }

  // A singular matrix only reaches its column space, so slide along it.
  const reachablePoint = findClosestImage(matrix, point);
  const preimage = findPreimage(matrix, reachablePoint, state.testVector);
  setTestVector({ x: shorten(preimage.x), y: shorten(preimage.y) });
  showFullMatrix();
}

/**
 * Returns handles for the two columns of a matrix.
 */
function createColumnHandles(matrix, drawnMatrix, setNewMatrix, titles) {
  return [
    {
      name: "firstColumn",
      title: titles[0],
      color: "iHat",
      point: transformPoint(drawnMatrix, { x: 1, y: 0 }),
      move: (point) => setNewMatrix({ ...matrix, a: point.x, c: point.y }),
    },
    {
      name: "secondColumn",
      title: titles[1],
      color: "jHat",
      point: transformPoint(drawnMatrix, { x: 0, y: 1 }),
      move: (point) => setNewMatrix({ ...matrix, b: point.x, d: point.y }),
    },
  ];
}

function createTestVectorHandle() {
  return { name: "testVector", title: "Vector x", color: "inputVector", point: state.testVector, move: setTestVector };
}

/**
 * Returns the handles of the current mode. When two tips are on the same
 * spot, the one that comes first is dragged.
 */
export function getHandles() {
  const matrix = getCurrentMatrix();

  if (state.mode === "basis") {
    return [createTestVectorHandle(), ...createColumnHandles(state.basis, state.basis, setBasis, BASIS_TITLES)];
  }

  if (state.mode === "compose") {
    if (state.layers.testVector) {
      return [createTestVectorHandle()];
    }
    return [];
  }

  if (state.mode === "system") {
    if (state.systemView === "column") {
      const targetHandle = { name: "target", title: "Vector b", color: "target", point: state.target, move: setTarget };
      return [targetHandle, ...createColumnHandles(matrix, matrix, setMatrix, COLUMN_TITLES)];
    }

    // In the row picture a drag moves the solution, and b follows as Ax.
    const system = solveSystem(matrix, state.target);
    if (system.type === "none") {
      return [];
    }
    return [
      {
        name: "solution",
        title: "Solution x",
        color: "inputVector",
        point: system.solution,
        move: (point) => setTarget(transformPoint(matrix, point)),
      },
    ];
  }

  const drawnMatrix = getDrawnMatrix();
  const columnHandles = createColumnHandles(matrix, drawnMatrix, setMatrix, COLUMN_TITLES);
  if (!state.layers.testVector) {
    return columnHandles;
  }
  const outputHandle = {
    name: "output",
    title: "Output Ax",
    color: "outputVector",
    point: transformPoint(drawnMatrix, state.testVector),
    move: moveOutput,
  };
  return [outputHandle, createTestVectorHandle(), ...columnHandles];
}

/**
 * Explains on the graph why a tip cannot go where the pointer is. Returns an
 * empty text when nothing is limited.
 */
export function describeLimits() {
  const draggedHandle = getHandles().find((handle) => handle.name === state.dragTarget);
  if (draggedHandle) {
    const { x, y } = draggedHandle.point;
    if (Math.max(Math.abs(x), Math.abs(y)) >= LARGEST_NUMBER) {
      return "Numbers can be at most $10{,}000$ in size";
    }
  }
  if (state.mode === "map" && state.layers.testVector) {
    const rank = calculateRank(getCurrentMatrix());
    if (state.outputDragMode === "A") {
      if (isZeroVector(state.testVector)) {
        return "$\\mathbf{x} = \\mathbf{0}$, so no matrix can move $A\\mathbf{x}$";
      }
      return "";
    }
    if (rank === 1) {
      return "$A\\mathbf{x}$ stays on $\\mathrm{Col}(A)$, because $\\det(A) = 0$";
    }
    if (rank === 0) {
      return "$A = 0$, so $A\\mathbf{x}$ is always $\\mathbf{0}$";
    }
  }
  return "";
}
