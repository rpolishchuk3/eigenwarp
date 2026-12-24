const CANVAS_BACKGROUND_COLOR = "#11151c";

const canvas = document.getElementById("grid-canvas");
const context = canvas.getContext("2d");

/**
 * Matches the number of pixels in the canvas to its size on the screen.
 * Without this, drawings look blurry on high density screens such as Retina.
 */
function resizeCanvas() {
  const pixelRatio = window.devicePixelRatio;

  // Setting the width or height also clears the canvas and resets its scale.
  canvas.width = Math.round(canvas.clientWidth * pixelRatio);
  canvas.height = Math.round(canvas.clientHeight * pixelRatio);

  // Scale all drawing so the rest of the code can work in CSS pixels.
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

/**
 * Draws one full frame. For now a frame is only the background.
 */
function drawScene() {
  context.fillStyle = CANVAS_BACKGROUND_COLOR;
  context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
}

/**
 * Redraws after a size change, because resizing erases the canvas.
 */
function handleResize() {
  resizeCanvas();
  drawScene();
}

window.addEventListener("resize", handleResize);

// Draw the first frame when the page loads.
handleResize();
