// Connects the page and the mouse to the matrix and the drawing.

import { createDeterminantFormula, updateDeterminantFormula } from "./determinant-formula.js";
import { calculateLabelPosition, drawScene } from "./drawing.js";
import { describeMatrix } from "./explanation.js";
import { interpolateFromIdentity } from "./interpolation.js";
import { createMatrixLatex, formatNumber, renderStaticFormulas, renderTextWithMath } from "./math-text.js";
import { createIdentityMatrix, createRotationMatrix, multiplyMatrices } from "./matrix.js";
import { PRESETS } from "./presets.js";
import { createView, mathToScreen, panView, screenToMath, zoomView } from "./view.js";

// How close in pixels the pointer must be to an arrow tip to grab it.
const GRAB_DISTANCE = 24;

// Dragged tips move in steps of 1 / 10 so the matrix has tidy numbers.
const SNAP_STEPS_PER_UNIT = 10;

const WHEEL_ZOOM_SPEED = 0.002;
const PINCH_ZOOM_SPEED = 0.01;
const BUTTON_ZOOM_FACTOR = 1.25;

// How long the animation from I to A takes, in milliseconds.
const ANIMATION_DURATION = 1500;

// How long the copy button shows its result, in milliseconds.
const COPY_MESSAGE_DURATION = 1500;

const canvas = document.getElementById("grid-canvas");
const context = canvas.getContext("2d");
const rotationSlider = document.getElementById("rotation-slider");
const rotationValue = document.getElementById("rotation-value");
const explanationSummary = document.getElementById("explanation-summary");
const explanationDetails = document.getElementById("explanation-details");
const presetButtons = document.getElementById("preset-buttons");
const copyLatexButton = document.getElementById("copy-latex-button");
const areaCheckbox = document.getElementById("area-checkbox");
const playButton = document.getElementById("play-button");
const progressSlider = document.getElementById("progress-slider");
const progressValue = document.getElementById("progress-value");
const iHatLabel = document.getElementById("i-hat-label");
const jHatLabel = document.getElementById("j-hat-label");

const MATRIX_ENTRY_NAMES = ["a", "b", "c", "d"];
const matrixInputs = {
  a: document.getElementById("matrix-a"),
  b: document.getElementById("matrix-b"),
  c: document.getElementById("matrix-c"),
  d: document.getElementById("matrix-d"),
};

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const view = createView(canvas.clientWidth, canvas.clientHeight);

// The matrix A in the panel is the rotation times baseMatrix.
// Keeping them apart lets the slider turn any matrix and turn it back.
let baseMatrix = createIdentityMatrix();
let rotationAngle = 0;

// The graph shows space part of the way from I to A.
// A progress of 0 shows the identity I, and 1 shows the full matrix A.
let progress = 1;
let isPlaying = false;

// When the last animation step ran, or null before the first step.
let lastStepTime = null;

// What the pointer is dragging: "none", "iHat", "jHat" or "view".
let dragTarget = "none";
let lastPointerPixel = { x: 0, y: 0 };

// The matrix box the user is typing in, or null when there is none.
let inputBeingEdited = null;

let isRenderScheduled = false;

// The explanation now on the page, kept to notice when it changes.
let shownExplanationText = "";

/**
 * Returns the matrix A in the panel, with the slider rotation applied last.
 */
function getCurrentMatrix() {
  return multiplyMatrices(createRotationMatrix(rotationAngle), baseMatrix);
}

/**
 * Returns the matrix drawn on the graph, which is on the way from I to A.
 */
function getDrawnMatrix() {
  return interpolateFromIdentity(getCurrentMatrix(), progress);
}

/**
 * Replaces the matrix and turns the rotation slider back to zero.
 */
function setMatrix(newMatrix) {
  baseMatrix = newMatrix;
  rotationAngle = 0;
  showFullMatrix();
}

/**
 * Stops the animation and shows the full matrix A.
 */
function showFullMatrix() {
  isPlaying = false;
  progress = 1;
}

/**
 * Plays the animation from the current progress to the full matrix A.
 */
function startAnimation() {
  isPlaying = true;
  lastStepTime = null;
  requestAnimationFrame(advanceAnimation);
}

/**
 * Moves the animation forward by the time that passed since the last step.
 * The browser calls this once per screen refresh and passes the time.
 */
function advanceAnimation(currentTime) {
  if (!isPlaying) {
    return;
  }

  if (lastStepTime !== null) {
    progress = progress + (currentTime - lastStepTime) / ANIMATION_DURATION;
  }
  lastStepTime = currentTime;

  if (progress >= 1) {
    showFullMatrix();
  } else {
    requestAnimationFrame(advanceAnimation);
  }
  requestRender();
}

/**
 * Asks for one redraw before the next screen refresh.
 * A mouse can send several events per refresh, so this avoids wasted work.
 */
function requestRender() {
  if (!isRenderScheduled) {
    isRenderScheduled = true;
    requestAnimationFrame(render);
  }
}

/**
 * Redraws the graph and updates the panel.
 */
function render() {
  isRenderScheduled = false;

  // The graph moves during the animation, but the panel always describes A.
  const drawnMatrix = getDrawnMatrix();
  drawScene(context, view, drawnMatrix, areaCheckbox.checked);
  updateArrowLabels(drawnMatrix);
  updatePlaybackControls();

  const matrix = getCurrentMatrix();
  updateMatrixInputs(matrix);
  updateDeterminantFormula(matrix);
  updateExplanation(matrix);

  rotationSlider.value = rotationAngle;
  rotationValue.textContent = rotationAngle + "°";
}

/**
 * Shows the progress of the animation in the bar under the graph.
 */
function updatePlaybackControls() {
  progressSlider.value = progress;
  progressValue.textContent = "t = " + progress.toFixed(2);

  if (isPlaying) {
    playButton.textContent = "Pause";
  } else {
    playButton.textContent = "Play";
  }
}

/**
 * Moves an arrow label so that its centre is at the given pixel.
 */
function moveLabel(label, pixel) {
  const moveToPixel = "translate(" + pixel.x + "px, " + pixel.y + "px)";
  label.style.transform = moveToPixel + " translate(-50%, -50%)";
}

/**
 * Keeps the two arrow labels next to the arrow tips.
 */
function updateArrowLabels(matrix) {
  moveLabel(iHatLabel, calculateLabelPosition(view, { x: matrix.a, y: matrix.c }));
  moveLabel(jHatLabel, calculateLabelPosition(view, { x: matrix.b, y: matrix.d }));
}

/**
 * Returns true when all four entries are whole numbers after rounding.
 */
function hasOnlyWholeNumbers(matrix) {
  for (const entryName of MATRIX_ENTRY_NAMES) {
    const roundedEntry = Number(formatNumber(matrix[entryName]));
    if (!Number.isInteger(roundedEntry)) {
      return false;
    }
  }
  return true;
}

/**
 * Shows the current matrix in the four input boxes.
 */
function updateMatrixInputs(matrix) {
  const showWholeNumbers = hasOnlyWholeNumbers(matrix);

  for (const entryName of MATRIX_ENTRY_NAMES) {
    const input = matrixInputs[entryName];

    // Leave the box being typed in alone, or it would erase "1." or "-".
    if (input !== inputBeingEdited) {
      let text = formatNumber(matrix[entryName]);

      // Always show two decimals so the digits line up and do not jump.
      if (!showWholeNumbers) {
        text = Number(text).toFixed(2);
      }
      input.value = text;
    }
  }
}

/**
 * Writes the summary and the list of details about the current matrix.
 */
function updateExplanation(matrix) {
  const explanation = describeMatrix(matrix);

  // Rendering LaTeX is slow, so do it only when the words really change.
  const explanationText = explanation.summary + explanation.details.join("");
  if (explanationText === shownExplanationText) {
    return;
  }
  shownExplanationText = explanationText;

  explanationSummary.textContent = explanation.summary;

  // Remove the old list items before adding the new ones.
  explanationDetails.replaceChildren();
  for (const detail of explanation.details) {
    const listItem = document.createElement("li");
    renderTextWithMath(listItem, detail);
    explanationDetails.appendChild(listItem);
  }
}

/**
 * Matches the number of pixels in the canvas to its size on the screen.
 * Without this, drawings look blurry on high density screens such as Retina.
 */
function resizeCanvas() {
  const pixelRatio = window.devicePixelRatio;
  view.width = canvas.clientWidth;
  view.height = canvas.clientHeight;

  // Setting the width or height also clears the canvas and resets its scale.
  canvas.width = Math.round(view.width * pixelRatio);
  canvas.height = Math.round(view.height * pixelRatio);

  // Scale all drawing so the rest of the code can work in CSS pixels.
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

/**
 * Redraws after a size change, because resizing erases the canvas.
 */
function handleResize() {
  resizeCanvas();
  render();
}

/**
 * Returns the pointer position in pixels from the canvas top left corner.
 */
function getPointerPixel(event) {
  return { x: event.offsetX, y: event.offsetY };
}

/**
 * Returns the distance in pixels between two screen positions.
 */
function calculateDistance(first, second) {
  const dx = first.x - second.x;
  const dy = first.y - second.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Returns what a drag starting at this pixel should move.
 */
function findDragTarget(pixel) {
  const matrix = getDrawnMatrix();

  // The columns of the matrix are the tips of the two arrows.
  const iHatTip = mathToScreen(view, { x: matrix.a, y: matrix.c });
  const jHatTip = mathToScreen(view, { x: matrix.b, y: matrix.d });
  const iHatDistance = calculateDistance(pixel, iHatTip);
  const jHatDistance = calculateDistance(pixel, jHatTip);

  // When both tips are in reach, take the closer one.
  if (iHatDistance <= GRAB_DISTANCE && iHatDistance <= jHatDistance) {
    return "iHat";
  }
  if (jHatDistance <= GRAB_DISTANCE) {
    return "jHat";
  }
  return "view";
}

/**
 * Rounds a coordinate to the nearest snap step.
 */
function snapToStep(value) {
  return Math.round(value * SNAP_STEPS_PER_UNIT) / SNAP_STEPS_PER_UNIT;
}

/**
 * Moves the tip of the dragged arrow and updates its matrix column.
 */
function moveArrowTip(arrowName, pixel) {
  const point = screenToMath(view, pixel);
  const newX = snapToStep(point.x);
  const newY = snapToStep(point.y);

  const newMatrix = getCurrentMatrix();
  if (arrowName === "iHat") {
    newMatrix.a = newX;
    newMatrix.c = newY;
  } else {
    newMatrix.b = newX;
    newMatrix.d = newY;
  }
  setMatrix(newMatrix);
}

/**
 * Shows a hand cursor when the pointer is over something that can be dragged.
 */
function updateCursor(pixel) {
  if (dragTarget !== "none") {
    canvas.style.cursor = "grabbing";
  } else if (findDragTarget(pixel) !== "view") {
    canvas.style.cursor = "grab";
  } else {
    canvas.style.cursor = "default";
  }
}

function handlePointerDown(event) {
  const pixel = getPointerPixel(event);
  dragTarget = findDragTarget(pixel);
  lastPointerPixel = pixel;

  // Keep receiving move events even if the pointer leaves the canvas.
  canvas.setPointerCapture(event.pointerId);
  updateCursor(pixel);
}

function handlePointerMove(event) {
  const pixel = getPointerPixel(event);

  if (dragTarget === "view") {
    panView(view, pixel.x - lastPointerPixel.x, pixel.y - lastPointerPixel.y);
    requestRender();
  } else if (dragTarget !== "none") {
    moveArrowTip(dragTarget, pixel);
    requestRender();
  }

  lastPointerPixel = pixel;
  updateCursor(pixel);
}

function handlePointerUp(event) {
  dragTarget = "none";
  updateCursor(getPointerPixel(event));
}

function handleWheel(event) {
  // Stop the browser from scrolling or zooming the whole page.
  event.preventDefault();

  // Browsers report a trackpad pinch as a wheel event with ctrlKey set.
  // Its steps are smaller than a scroll, so it needs a higher speed.
  let zoomSpeed = WHEEL_ZOOM_SPEED;
  if (event.ctrlKey) {
    zoomSpeed = PINCH_ZOOM_SPEED;
  }

  // The exponential makes equal scrolls in and out cancel each other.
  const zoomFactor = Math.exp(-event.deltaY * zoomSpeed);
  zoomView(view, zoomFactor, getPointerPixel(event));
  requestRender();
}

/**
 * Zooms around the centre of the canvas, for the zoom buttons.
 */
function zoomAtCenter(zoomFactor) {
  zoomView(view, zoomFactor, { x: view.width / 2, y: view.height / 2 });
  requestRender();
}

function handleZoomIn() {
  zoomAtCenter(BUTTON_ZOOM_FACTOR);
}

function handleZoomOut() {
  zoomAtCenter(1 / BUTTON_ZOOM_FACTOR);
}

function handlePlayClick() {
  if (isPlaying) {
    isPlaying = false;
  } else {
    // Start over when the animation has already reached the end.
    if (progress === 1) {
      progress = 0;
    }
    startAnimation();
  }
  requestRender();
}

function handleProgressInput() {
  isPlaying = false;
  progress = Number(progressSlider.value);
  requestRender();
}

function handleRotationInput() {
  rotationAngle = Number(rotationSlider.value);
  showFullMatrix();
  requestRender();
}

/**
 * Changes one matrix entry to the number typed in its box.
 */
function handleMatrixInput(entryName) {
  const input = matrixInputs[entryName];
  inputBeingEdited = input;

  // An empty or unfinished number such as "-" gives NaN. Wait for more typing.
  const newValue = input.valueAsNumber;
  if (Number.isNaN(newValue)) {
    return;
  }

  const newMatrix = getCurrentMatrix();
  newMatrix[entryName] = newValue;
  setMatrix(newMatrix);
  requestRender();
}

/**
 * Shows the real matrix value again when the user leaves a box.
 */
function handleMatrixInputBlur() {
  inputBeingEdited = null;
  requestRender();
}

function connectMatrixInputs() {
  for (const entryName of MATRIX_ENTRY_NAMES) {
    const input = matrixInputs[entryName];
    input.addEventListener("input", () => handleMatrixInput(entryName));
    input.addEventListener("blur", handleMatrixInputBlur);
  }
}

/**
 * Loads a preset matrix and plays how space gets there.
 */
function handlePresetClick(matrix) {
  setMatrix(matrix);

  // Skip the motion for people who asked their system to reduce it.
  if (!reducedMotionQuery.matches) {
    progress = 0;
    startAnimation();
  }
  requestRender();
}

/**
 * Adds one button to the panel for every preset matrix.
 */
function createPresetButtons() {
  for (const preset of PRESETS) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = preset.name;
    button.addEventListener("click", () => handlePresetClick(preset.matrix));
    presetButtons.appendChild(button);
  }
}

/**
 * Shows a short message on the copy button, then its normal text again.
 */
function showCopyMessage(message) {
  copyLatexButton.textContent = message;
  setTimeout(() => {
    copyLatexButton.textContent = "Copy as LaTeX";
  }, COPY_MESSAGE_DURATION);
}

/**
 * Copies the current matrix to the clipboard as LaTeX code.
 */
async function handleCopyLatex() {
  try {
    await navigator.clipboard.writeText(createMatrixLatex(getCurrentMatrix()));
    showCopyMessage("Copied");
  } catch (error) {
    // The browser can refuse access to the clipboard.
    console.error("Could not copy the matrix:", error);
    showCopyMessage("Copy failed");
  }
}

/**
 * Goes back to the identity matrix and the starting view.
 */
function handleReset() {
  setMatrix(createIdentityMatrix());

  const startingView = createView(view.width, view.height);
  view.centerX = startingView.centerX;
  view.centerY = startingView.centerY;
  view.pixelsPerUnit = startingView.pixelsPerUnit;

  requestRender();
}

window.addEventListener("resize", handleResize);
canvas.addEventListener("pointerdown", handlePointerDown);
canvas.addEventListener("pointermove", handlePointerMove);
canvas.addEventListener("pointerup", handlePointerUp);
canvas.addEventListener("pointercancel", handlePointerUp);

// Mark the listener as not passive so it is allowed to block page scrolling.
canvas.addEventListener("wheel", handleWheel, { passive: false });

rotationSlider.addEventListener("input", handleRotationInput);
progressSlider.addEventListener("input", handleProgressInput);
playButton.addEventListener("click", handlePlayClick);
areaCheckbox.addEventListener("change", requestRender);
document.getElementById("zoom-in-button").addEventListener("click", handleZoomIn);
document.getElementById("zoom-out-button").addEventListener("click", handleZoomOut);
document.getElementById("reset-button").addEventListener("click", handleReset);

copyLatexButton.addEventListener("click", handleCopyLatex);

connectMatrixInputs();
createPresetButtons();
renderStaticFormulas();
createDeterminantFormula();

// Draw the first frame when the page loads.
handleResize();

// Draw again once the web fonts have loaded, so the axis numbers use them.
document.fonts.ready.then(requestRender);
