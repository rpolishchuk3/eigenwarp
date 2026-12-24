// The arrow tips that can be dragged in each mode, and what a drag changes.

import { transformPoint } from "../math/matrix.js";
import { calculateRank } from "../math/subspaces.js";
import { findClosestImage, findPreimage, solveSystem, steerMatrix } from "../math/system.js";
import { calculateLength } from "../math/vector.js";
import {
  getCurrentMatrix,
  getDrawnMatrix,
  setBasis,
  setMatrix,
  setTarget,
  setTestVector,
  showFullMatrix,
  state,
} from "./state.js";

// A shorter x gives A no direction to be steered in.
const MIN_STEERING_LENGTH = 0.000001;

/**
 * Moves the tip of Ax. By default A stays and x follows. With isSteering, x
 * stays and A follows.
 */
function moveOutput(point, isSteering) {
  const matrix = getCurrentMatrix();
  if (isSteering || state.outputDragMode === "A") {
    if (calculateLength(state.testVector) > MIN_STEERING_LENGTH) {
      setMatrix(steerMatrix(matrix, state.testVector, point));
    }
    return;
  }

  // A singular matrix only reaches its column space, so slide along it.
  const reachablePoint = findClosestImage(matrix, point);
  setTestVector(findPreimage(matrix, reachablePoint, state.testVector));
  showFullMatrix();
}

/**
 * Returns handles for the two columns of a matrix.
 */
function createColumnHandles(matrix, drawnMatrix, setNewMatrix) {
  return [
    {
      name: "firstColumn",
      color: "iHat",
      point: transformPoint(drawnMatrix, { x: 1, y: 0 }),
      move: (point) => setNewMatrix({ ...matrix, a: point.x, c: point.y }),
    },
    {
      name: "secondColumn",
      color: "jHat",
      point: transformPoint(drawnMatrix, { x: 0, y: 1 }),
      move: (point) => setNewMatrix({ ...matrix, b: point.x, d: point.y }),
    },
  ];
}

function createTestVectorHandle() {
  return { name: "testVector", color: "inputVector", point: state.testVector, move: setTestVector };
}

/**
 * Returns the handles of the current mode. When two tips are on the same
 * spot, the one that comes first is dragged.
 */
export function getHandles() {
  const matrix = getCurrentMatrix();

  if (state.mode === "basis") {
    return [createTestVectorHandle(), ...createColumnHandles(state.basis, state.basis, setBasis)];
  }

  if (state.mode === "compose") {
    if (state.layers.testVector) {
      return [createTestVectorHandle()];
    }
    return [];
  }

  if (state.mode === "system") {
    if (state.systemView === "column") {
      const targetHandle = { name: "target", color: "target", point: state.target, move: setTarget };
      return [targetHandle, ...createColumnHandles(matrix, matrix, setMatrix)];
    }

    // In the row picture a drag moves the solution, and b follows as Ax.
    const system = solveSystem(matrix, state.target);
    if (system.type === "none") {
      return [];
    }
    return [
      {
        name: "solution",
        color: "inputVector",
        point: system.solution,
        move: (point) => setTarget(transformPoint(matrix, point)),
      },
    ];
  }

  const drawnMatrix = getDrawnMatrix();
  const columnHandles = createColumnHandles(matrix, drawnMatrix, setMatrix);
  if (!state.layers.testVector) {
    return columnHandles;
  }
  const outputHandle = {
    name: "output",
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
  if (state.mode === "map" && state.layers.testVector) {
    const rank = calculateRank(getCurrentMatrix());
    if (state.outputDragMode === "A") {
      if (calculateLength(state.testVector) <= MIN_STEERING_LENGTH) {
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
