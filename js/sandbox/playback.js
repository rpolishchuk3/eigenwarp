// The animation from the identity I to A, or through A and B, and its controls.

import { renderTextWithMath } from "../math-text.js";
import { animate, finishAnimations, GLIDE_DURATION } from "../motion.js";
import { requestRender } from "../render-loop.js";
import { getFullProgress, showFullMatrix, state } from "./state.js";

// How long one matrix takes, in milliseconds.
const ANIMATION_DURATION = 1500;

const playbackBar = document.getElementById("playback");
const progressEnd = document.getElementById("progress-end");
const playButton = document.getElementById("play-button");
const progressSlider = document.getElementById("progress-slider");
const progressValue = document.getElementById("progress-value");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

// When the last animation step ran, or null before the first step.
let lastStepTime = null;

// True while the browser is going to call advanceAnimation again.
let isAnimationRunning = false;

/**
 * Plays the animation from the current progress to the end.
 */
function startAnimation() {
  state.isPlaying = true;
  lastStepTime = null;

  // A running animation continues, so starting another would double it.
  if (!isAnimationRunning) {
    isAnimationRunning = true;
    requestAnimationFrame(advanceAnimation);
  }
}

/**
 * Moves the animation forward by the time that passed since the last step.
 * The browser calls this once per screen refresh and passes the time.
 */
function advanceAnimation(currentTime) {
  isAnimationRunning = false;
  if (!state.isPlaying) {
    return;
  }

  if (lastStepTime !== null) {
    state.progress = state.progress + (currentTime - lastStepTime) / ANIMATION_DURATION;
  }
  lastStepTime = currentTime;

  if (state.progress >= getFullProgress()) {
    showFullMatrix();
  } else {
    isAnimationRunning = true;
    requestAnimationFrame(advanceAnimation);
  }
  requestRender();
}

/**
 * Plays from the identity, after new matrices were loaded.
 */
export function playFromStart() {
  // Skip the motion for people who asked their system to reduce it.
  if (reducedMotionQuery.matches) {
    showFullMatrix();
  } else {
    state.progress = 0;
    startAnimation();
  }
  requestRender();
}

/**
 * Glides from an earlier matrix to the current one, after a preset or a link
 * replaced it. Drags never use this, so they stay immediate.
 */
export function glideFrom(oldMatrix) {
  finishAnimations();
  state.transition = { from: oldMatrix, share: 0 };
  const show = (share) => {
    if (state.transition !== null) {
      state.transition.share = share;
    }
    requestRender();
  };
  animate(GLIDE_DURATION, show, () => {
    state.transition = null;
    requestRender();
  });
}

/**
 * Shows the progress of the animation in the bar under the graph.
 */
export function updatePlaybackControls() {
  playbackBar.hidden = state.mode === "system" || state.mode === "basis";
  progressSlider.max = getFullProgress();
  if (state.mode === "compose") {
    renderTextWithMath(progressEnd, "$" + state.order + "$");
  } else {
    renderTextWithMath(progressEnd, "$A$");
  }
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
    if (state.progress === getFullProgress()) {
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
