// The animation from the identity I to the matrix A, and its controls.

import { requestRender } from "./render-loop.js";
import { setMatrix, showFullMatrix, state } from "./state.js";

// How long the whole animation takes, in milliseconds.
const ANIMATION_DURATION = 1500;

const playButton = document.getElementById("play-button");
const progressSlider = document.getElementById("progress-slider");
const progressValue = document.getElementById("progress-value");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

// When the last animation step ran, or null before the first step.
let lastStepTime = null;

/**
 * Plays the animation from the current progress to the full matrix A.
 */
function startAnimation() {
  state.isPlaying = true;
  lastStepTime = null;
  requestAnimationFrame(advanceAnimation);
}

/**
 * Moves the animation forward by the time that passed since the last step.
 * The browser calls this once per screen refresh and passes the time.
 */
function advanceAnimation(currentTime) {
  if (!state.isPlaying) {
    return;
  }

  if (lastStepTime !== null) {
    state.progress = state.progress + (currentTime - lastStepTime) / ANIMATION_DURATION;
  }
  lastStepTime = currentTime;

  if (state.progress >= 1) {
    showFullMatrix();
  } else {
    requestAnimationFrame(advanceAnimation);
  }
  requestRender();
}

/**
 * Loads a matrix and plays how space gets there.
 */
export function playMatrix(matrix) {
  const wasPlaying = state.isPlaying;
  setMatrix(matrix);

  // Skip the motion for people who asked their system to reduce it.
  if (!reducedMotionQuery.matches) {
    state.progress = 0;
    if (wasPlaying) {
      // The running animation continues, so starting another would double it.
      state.isPlaying = true;
    } else {
      startAnimation();
    }
  }
  requestRender();
}

/**
 * Shows the progress of the animation in the bar under the graph.
 */
export function updatePlaybackControls() {
  progressSlider.value = state.progress;
  progressValue.textContent = "t = " + state.progress.toFixed(2);

  if (state.isPlaying) {
    playButton.textContent = "Pause";
  } else {
    playButton.textContent = "Play";
  }
}

function handlePlayClick() {
  if (state.isPlaying) {
    state.isPlaying = false;
  } else {
    // Start over when the animation has already reached the end.
    if (state.progress === 1) {
      state.progress = 0;
    }
    startAnimation();
  }
  requestRender();
}

function handleProgressInput() {
  state.isPlaying = false;
  state.progress = Number(progressSlider.value);
  requestRender();
}

export function connectPlayback() {
  playButton.addEventListener("click", handlePlayClick);
  progressSlider.addEventListener("input", handleProgressInput);
}
