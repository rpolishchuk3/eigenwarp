// Draws one full frame of the sandbox. Every mode has its own picture.

import { COLORS } from "../colors.js";
import { drawAxisLabels, drawOriginalGrid, drawTransformedGrid } from "../drawing.js";
import { addEndlessLine } from "../grid.js";
import { calculateEigen } from "../math/eigen.js";
import { transformPoint } from "../math/matrix.js";
import {
  drawCombination,
  drawEigenvectorLines,
  drawLongLine,
  drawSolutionLine,
  drawSubspaces,
  drawTestVector,
  drawUnitCircle,
  drawUnitSquare,
} from "../overlays.js";
import { animate } from "../motion.js";
import { requestRender } from "../render-loop.js";
import { addLineToPath, drawArrow, drawHandle, strokePath } from "../shapes.js";
import { calculateRank, findColumnSpaceDirection } from "../math/subspaces.js";
import { solveSystem } from "../math/system.js";
import { arePointsClose, calculateLength, scaleVector } from "../math/vector.js";
import { getHandles } from "./handles.js";
import { getCurrentMatrix, getDrawnMatrix, getStages, getSubject, state } from "./state.js";

// How long the eigenvector lines take to appear, in milliseconds.
const FADE_DURATION = 250;

let wereEigenvectorsVisible = false;
let eigenvectorOpacity = 1;

/**
 * Draws the images of i-hat and j-hat under a matrix.
 */
function drawColumns(context, view, matrix) {
  drawArrow(context, view, transformPoint(matrix, { x: 1, y: 0 }), COLORS.iHat);
  drawArrow(context, view, transformPoint(matrix, { x: 0, y: 1 }), COLORS.jHat);
}

/**
 * Draws the eigenvector lines. They fade in when they are turned on, and when
 * a drag reaches a matrix with real eigenvalues.
 */
function fadeInEigenvectorLines(context, view, matrix) {
  const areVisible = state.layers.eigenvectors && calculateEigen(matrix).vectors.length > 0;
  if (areVisible && !wereEigenvectorsVisible) {
    eigenvectorOpacity = 0;
    animate(FADE_DURATION, (share) => {
      eigenvectorOpacity = share;
      requestRender();
    });
  }
  wereEigenvectorsVisible = areVisible;
  if (areVisible) {
    drawEigenvectorLines(context, view, matrix, eigenvectorOpacity);
  }
}

/**
 * Draws the optional layers below the arrows. lineMatrix is the matrix whose
 * eigenvectors and subspaces are shown. They stay still in the animation.
 */
function drawLayers(context, view, drawnMatrix, lineMatrix) {
  if (state.layers.grid) {
    drawTransformedGrid(context, view, drawnMatrix);
  }
  if (state.layers.area) {
    drawUnitSquare(context, view, drawnMatrix);
  }
  drawAxisLabels(context, view);
  if (state.layers.subspaces) {
    drawSubspaces(context, view, lineMatrix);
  }
  fadeInEigenvectorLines(context, view, lineMatrix);
  if (state.layers.circle) {
    drawUnitCircle(context, view, drawnMatrix);
  }
}

function drawMapScene(context, view) {
  const matrix = getCurrentMatrix();
  const drawnMatrix = getDrawnMatrix();
  drawLayers(context, view, drawnMatrix, matrix);
  drawColumns(context, view, drawnMatrix);

  if (state.layers.testVector) {
    // Every point on this line has the same image, so x may slide along it.
    if (calculateRank(matrix) === 1) {
      drawSolutionLine(context, view, matrix, state.testVector);
    }
    drawTestVector(context, view, drawnMatrix, state.testVector);
  }
}

/**
 * Returns the vector after the first of two matrices, or null while the first
 * matrix is still moving.
 */
function getMiddleVector() {
  if (state.progress <= 1) {
    return null;
  }
  return transformPoint(getStages()[0], state.testVector);
}

/**
 * Draws the vector between the two steps, paler than the start and the end.
 */
function drawMiddleVector(context, view, vector) {
  context.globalAlpha = 0.5;
  drawArrow(context, view, vector, COLORS.outputVector);
  context.globalAlpha = 1;
}

function drawComposeScene(context, view) {
  const drawnMatrix = getDrawnMatrix();
  drawLayers(context, view, drawnMatrix, getSubject().matrix);
  drawColumns(context, view, drawnMatrix);
  if (state.layers.testVector) {
    const middle = getMiddleVector();
    if (middle !== null) {
      drawMiddleVector(context, view, middle);
    }
    drawTestVector(context, view, drawnMatrix, state.testVector);
  }
}

/**
 * Draws b as a mix of the columns of A, or the closest point A can reach.
 */
function drawColumnPicture(context, view, matrix, system) {
  if (state.layers.grid) {
    drawTransformedGrid(context, view, matrix);
  }
  drawAxisLabels(context, view);
  if (calculateRank(matrix) === 1) {
    drawLongLine(context, view, findColumnSpaceDirection(matrix), COLORS.columnSpace, 4);
  }

  if (system.type === "none") {
    // The dashed line is the part of b that A cannot reach.
    context.setLineDash([4, 5]);
    context.beginPath();
    addLineToPath(context, view, system.closest, state.target);
    strokePath(context, COLORS.nullSpace, 2.5);
    context.setLineDash([]);
  } else {
    drawCombination(context, view, matrix, system.solution);
  }
  drawArrow(context, view, state.target, COLORS.target);
  drawColumns(context, view, matrix);
}

/**
 * Draws the line of all x with row . x = value. A row of zeros has no line.
 */
function drawRowLine(context, view, row, value, color, dash) {
  const lengthSquared = row.x * row.x + row.y * row.y;
  if (lengthSquared === 0) {
    return;
  }

  // The point of the line closest to the origin is a multiple of the row.
  const closestPoint = scaleVector(row, value / lengthSquared);
  context.setLineDash(dash);
  context.beginPath();
  addEndlessLine(context, view, closestPoint, { x: -row.y, y: row.x });
  strokePath(context, color, 2.5);
  context.setLineDash([]);
}

function drawRowPicture(context, view, matrix, system) {
  drawAxisLabels(context, view);
  drawRowLine(context, view, { x: matrix.a, y: matrix.b }, state.target.x, COLORS.mutedText, []);
  drawRowLine(context, view, { x: matrix.c, y: matrix.d }, state.target.y, COLORS.mutedText, [12, 7]);
  if (system.type !== "none") {
    drawArrow(context, view, system.solution, COLORS.inputVector, true);
  }
}

function drawSystemScene(context, view) {
  const matrix = getDrawnMatrix();
  const system = solveSystem(matrix, state.target);
  if (state.systemView === "column") {
    drawColumnPicture(context, view, matrix, system);
  } else {
    drawRowPicture(context, view, matrix, system);
  }
}

/**
 * Draws x as a mix of the basis vectors, on the slanted grid of the basis.
 */
function drawBasisScene(context, view) {
  const basis = getDrawnMatrix();
  if (state.layers.grid) {
    drawTransformedGrid(context, view, basis);
  }
  drawAxisLabels(context, view);
  fadeInEigenvectorLines(context, view, getCurrentMatrix());

  const coordinates = solveSystem(basis, state.testVector);
  if (coordinates.type === "unique") {
    drawCombination(context, view, basis, coordinates.solution);
  }
  drawColumns(context, view, basis);
  drawArrow(context, view, state.testVector, COLORS.inputVector, true);
}

const SCENES = {
  map: drawMapScene,
  system: drawSystemScene,
  compose: drawComposeScene,
  basis: drawBasisScene,
};

export function drawScene(context, view) {
  context.fillStyle = COLORS.graphBackground;
  context.fillRect(0, 0, view.width, view.height);
  drawOriginalGrid(context, view);
  SCENES[state.mode](context, view);

  for (const handle of getHandles()) {
    drawHandle(context, view, handle.point, COLORS[handle.color], handle.name === state.hoverTarget);
  }
}

/**
 * Returns the labels next to arrow tips as { latex, className, tip }.
 */
export function listTipLabels() {
  const matrix = getDrawnMatrix();
  const firstTip = transformPoint(matrix, { x: 1, y: 0 });
  const secondTip = transformPoint(matrix, { x: 0, y: 1 });
  const x = { latex: "\\mathbf{x}", className: "input-vector-value", tip: state.testVector };

  if (state.mode === "basis") {
    return [
      { latex: "\\mathbf{b}_1", className: "i-hat-value", tip: firstTip },
      { latex: "\\mathbf{b}_2", className: "j-hat-value", tip: secondTip },
      x,
    ];
  }

  if (state.mode === "system" && state.systemView === "row") {
    const system = solveSystem(matrix, state.target);
    if (system.type === "none" || calculateLength(system.solution) === 0) {
      return [];
    }
    return [{ ...x, tip: system.solution }];
  }

  if (state.mode === "system") {
    return [
      { latex: "\\mathbf{a}_1", className: "i-hat-value", tip: firstTip },
      { latex: "\\mathbf{a}_2", className: "j-hat-value", tip: secondTip },
      { latex: "\\mathbf{b}", className: "target-value", tip: state.target },
    ];
  }

  const labels = [
    { latex: "\\hat{\\imath}", className: "i-hat-value", tip: firstTip },
    { latex: "\\hat{\\jmath}", className: "j-hat-value", tip: secondTip },
  ];
  if (state.layers.testVector) {
    let outputLatex = "A\\mathbf{x}";
    if (state.mode === "compose") {
      outputLatex = createStageLatex();
    }
    const image = transformPoint(matrix, state.testVector);
    const output = { latex: outputLatex, className: "output-vector-value", tip: image };

    // One label is enough when both arrows end on the same spot.
    if (arePointsClose(image, state.testVector)) {
      labels.push({ ...output, latex: "\\mathbf{x} = " + outputLatex });
    } else {
      labels.push(x, output);
    }
    const middle = getMiddleVector();
    if (state.mode === "compose" && middle !== null && !arePointsClose(middle, state.testVector) && !arePointsClose(middle, image)) {
      labels.push({ latex: state.order[1] + "\\mathbf{x}", className: "middle-vector-value", tip: middle });
    }
  }
  return labels;
}

/**
 * Returns the name of the moving vector, for example "BA\\mathbf{x}" at the
 * end. In the middle of a move it has no name of its own.
 */
function createStageLatex() {
  const [secondName, firstName] = state.order;
  if (state.progress === 2) {
    return state.order + "\\mathbf{x}";
  }
  if (state.progress === 1) {
    return firstName + "\\mathbf{x}";
  }
  if (state.progress > 1) {
    return "\\to " + secondName + firstName + "\\mathbf{x}";
  }
  return "\\to " + firstName + "\\mathbf{x}";
}
