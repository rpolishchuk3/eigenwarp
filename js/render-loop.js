// Lets every file ask for a redraw without knowing how the page is drawn.

let renderFunction = null;
let isRenderScheduled = false;

/**
 * Sets the function that redraws the page. main.js calls this once.
 */
export function setRenderFunction(newRenderFunction) {
  renderFunction = newRenderFunction;
}

/**
 * Asks for one redraw before the next screen refresh.
 * A mouse can send several events per refresh, so this avoids wasted work.
 */
export function requestRender() {
  if (!isRenderScheduled) {
    isRenderScheduled = true;
    requestAnimationFrame(runRender);
  }
}

function runRender() {
  isRenderScheduled = false;
  renderFunction();
}
