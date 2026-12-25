// Undo and redo for the numbers and the mode of the sandbox.

import { copyState, restoreState, state } from "./state.js";

const MAX_STEPS = 100;

// A drag or a typed number changes the state many times. It counts as one
// step once the state has been still for this many milliseconds.
const STEP_DELAY = 400;

// Every saved state, with the current one at position.
let steps = [];
let position = -1;
let stepTimer = null;

function isSameState(first, second) {
  return JSON.stringify(first) === JSON.stringify(second);
}

/**
 * Saves the current state as a new step if something has changed.
 */
export function saveStep() {
  clearTimeout(stepTimer);
  const current = copyState();
  if (position >= 0 && isSameState(steps[position], current)) {
    return false;
  }

  // A new change after an undo replaces the steps that were undone.
  steps = [...steps.slice(0, position + 1), current].slice(-MAX_STEPS);
  position = steps.length - 1;
  return true;
}

/**
 * Saves a step once the state is still. onSaved runs when there is a new one.
 */
export function scheduleStep(onSaved) {
  clearTimeout(stepTimer);
  stepTimer = setTimeout(() => {
    if (state.dragTarget === "none" && !state.isPlaying && saveStep()) {
      onSaved();
    }
  }, STEP_DELAY);
}

export function canUndo() {
  return position > 0 || (position === 0 && !isSameState(steps[0], copyState()));
}

export function canRedo() {
  return position < steps.length - 1;
}

export function undo() {
  // Save a change that is still waiting first, so that undo removes only it.
  saveStep();
  if (position > 0) {
    position = position - 1;
    restoreState(steps[position]);
  }
}

export function redo() {
  if (canRedo()) {
    position = position + 1;
    restoreState(steps[position]);
  }
}
