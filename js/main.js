// Starts the app, and redraws the page whenever the state changes.

import { createDeterminantFormula } from "./determinant-formula.js";
import { drawScene } from "./drawing.js";
import { connectGuide, updateGuide } from "./guide.js";
import { connectInspector, updateInspector } from "./inspector.js";
import { updateLabels } from "./labels.js";
import { connectLayerCheckboxes, updateLayerCheckboxes } from "./layers.js";
import { connectLink, scheduleAddressUpdate } from "./link.js";
import { renderStaticFormulas } from "./math-text.js";
import { createIdentityMatrix } from "./matrix.js";
import { connectMatrixEditor, updateMatrixInputs } from "./matrix-editor.js";
import { connectPlayback, updatePlaybackControls } from "./playback.js";
import { connectPointer } from "./pointer.js";
import { requestRender, setRenderFunction } from "./render-loop.js";
import { getCurrentMatrix, getDrawnMatrix, resetTestVector, setMatrix, state } from "./state.js";
import { connectTabs, updateTabs } from "./tabs.js";
import { createView, zoomView } from "./view.js";

const BUTTON_ZOOM_FACTOR = 1.25;

const canvas = document.getElementById("grid-canvas");
const context = canvas.getContext("2d");
const view = createView(canvas.clientWidth, canvas.clientHeight);

/**
 * Redraws the graph and updates the panel to match the state.
 */
function render() {
  // The graph moves during the animation, but the panel always describes A.
  const matrix = getCurrentMatrix();
  drawScene(context, view, {
    matrix: matrix,
    drawnMatrix: getDrawnMatrix(),
    testVector: state.testVector,
    layers: state.layers,
  });
  updateLabels(view);
  updatePlaybackControls();
  updateLayerCheckboxes();

  updateMatrixInputs(matrix);
  updateTabs();
  if (state.activeTab === "guide") {
    updateGuide(matrix);
  } else {
    updateInspector(matrix);
  }

  scheduleAddressUpdate();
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
 * Zooms around the centre of the canvas, for the zoom buttons.
 */
function zoomAtCenter(zoomFactor) {
  zoomView(view, zoomFactor, { x: view.width / 2, y: view.height / 2 });
  requestRender();
}

/**
 * Goes back to the identity matrix and the starting view.
 */
function handleReset() {
  setMatrix(createIdentityMatrix());
  resetTestVector();

  const startingView = createView(view.width, view.height);
  view.centerX = startingView.centerX;
  view.centerY = startingView.centerY;
  view.pixelsPerUnit = startingView.pixelsPerUnit;

  requestRender();
}

setRenderFunction(render);
renderStaticFormulas();
createDeterminantFormula();

connectGuide();
connectInspector();
connectLayerCheckboxes();
connectMatrixEditor();
connectPlayback();
connectPointer(canvas, view);
connectTabs();
connectLink();

document.getElementById("zoom-in-button").addEventListener("click", () => zoomAtCenter(BUTTON_ZOOM_FACTOR));
document.getElementById("zoom-out-button").addEventListener("click", () => zoomAtCenter(1 / BUTTON_ZOOM_FACTOR));
document.getElementById("reset-button").addEventListener("click", handleReset);
window.addEventListener("resize", handleResize);

// Draw the first frame when the page loads.
handleResize();

// Draw again once the web fonts have loaded, so the axis numbers use them.
document.fonts.ready.then(requestRender);
