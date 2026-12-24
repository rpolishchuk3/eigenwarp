// Starts the app, shows the right page, and redraws the sandbox.

import { updateColors } from "./colors.js";
import { connectCourseTrack } from "./course-track.js";
import { createDeterminantFormula } from "./determinant-formula.js";
import { drawScene } from "./drawing.js";
import { connectGuide, updateGuide } from "./guide.js";
import { connectInspector, updateInspector, updatePresetBank } from "./inspector.js";
import { redrawLabGraphs } from "./labs/lab-canvas.js";
import { updateLabels } from "./labels.js";
import { connectLayerCheckboxes, updateLayerCheckboxes } from "./layers.js";
import { cancelAddressUpdate, loadSandboxState, scheduleAddressUpdate } from "./link.js";
import { renderStaticFormulas } from "./math-text.js";
import { createIdentityMatrix } from "./matrix.js";
import { connectMatrixEditor, updateMatrixInputs } from "./matrix-editor.js";
import { getChapterTitle, resetChapterPage, showChapterPage } from "./pages/chapter-page.js";
import { showChaptersPage } from "./pages/chapters-page.js";
import { showReferencesPage } from "./pages/references-page.js";
import { connectPlayback, updatePlaybackControls } from "./playback.js";
import { connectPointer } from "./pointer.js";
import { requestRender, setRenderFunction } from "./render-loop.js";
import { readRoute, startRouter } from "./router.js";
import { getCurrentMatrix, getDrawnMatrix, resetTestVector, setMatrix, state } from "./state.js";
import { connectTabs, updateTabs } from "./tabs.js";
import { createView, resetView, zoomView } from "./view.js";

const BUTTON_ZOOM_FACTOR = 1.25;

const canvas = document.getElementById("grid-canvas");
const context = canvas.getContext("2d");
const view = createView(canvas.clientWidth, canvas.clientHeight);

// Keep the axis numbers clear of the zoom buttons and the Play bar.
view.coveredWidth = 56;
view.coveredHeight = 68;

// The four pages. Only one is visible at a time.
const PAGES = {
  chapters: document.getElementById("chapters-page"),
  chapter: document.getElementById("chapter-page"),
  sandbox: document.getElementById("sandbox-page"),
  references: document.getElementById("references-page"),
};

/**
 * Redraws the graph and updates the panel to match the state.
 */
function render() {
  // The other pages draw themselves.
  if (PAGES.sandbox.hidden) {
    return;
  }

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
  if (!PAGES.sandbox.hidden) {
    resizeCanvas();
    render();
  }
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
  handleViewReset();
}

/**
 * Goes back to the starting view and keeps the matrix.
 */
function handleViewReset() {
  resetView(view);
  requestRender();
}

/**
 * Draws every graph again in the colours of the new theme.
 */
function handleThemeChange() {
  updateColors();
  redrawLabGraphs();
  requestRender();
}

/**
 * Makes one page visible and marks its link in the top bar.
 */
function showPage(name, title) {
  for (const pageName of Object.keys(PAGES)) {
    PAGES[pageName].hidden = pageName !== name;
  }
  document.title = title + " | Eigenwarp";

  let linkName = name;
  if (name === "chapter") {
    linkName = "chapters";
  }
  for (const link of document.querySelectorAll(".top-bar [data-page]")) {
    if (link.dataset.page === linkName) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

/**
 * Shows the page for an address from js/router.js.
 */
function showRoute({ names, parameters }) {
  cancelAddressUpdate();
  const [pageName, chapterSlug, sectionId] = names;

  if (pageName === "sandbox") {
    loadSandboxState(parameters);
    showPage("sandbox", "Sandbox");

    // The canvas has no size while its page is hidden, so measure it now.
    handleResize();
    return;
  }
  if (pageName === "references") {
    showReferencesPage();
    showPage("references", "References");
    window.scrollTo(0, 0);
    return;
  }
  if (pageName === "chapters" && chapterSlug) {
    // Show the page first, because a hidden page cannot scroll to a section.
    showPage("chapter", "Chapter");
    if (showChapterPage(chapterSlug, sectionId)) {
      document.title = getChapterTitle() + " | Eigenwarp";
      return;
    }
  }

  // Unknown addresses lead to the list of chapters.
  showChaptersPage();
  showPage("chapters", "Chapters");
  window.scrollTo(0, 0);
}

/**
 * Updates every page after the user picks another course.
 */
function handleTrackChange() {
  updatePresetBank();
  resetChapterPage();
  showRoute(readRoute());
}

setRenderFunction(render);
renderStaticFormulas();
createDeterminantFormula();

connectCourseTrack(handleTrackChange);
connectGuide();
connectInspector();
connectLayerCheckboxes();
connectMatrixEditor();
connectPlayback();
connectPointer(canvas, view);
connectTabs();

document.getElementById("zoom-in-button").addEventListener("click", () => zoomAtCenter(BUTTON_ZOOM_FACTOR));
document.getElementById("zoom-out-button").addEventListener("click", () => zoomAtCenter(1 / BUTTON_ZOOM_FACTOR));
document.getElementById("reset-view-button").addEventListener("click", handleViewReset);
document.getElementById("reset-button").addEventListener("click", handleReset);
window.addEventListener("resize", handleResize);
window.addEventListener("themechange", handleThemeChange);

startRouter(showRoute);

// Draw again once the web fonts have loaded, so the axis numbers use them.
document.fonts.ready.then(requestRender);
