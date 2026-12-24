// Finds the Pause and Check questions of a chapter and remembers which ones
// were answered correctly.

import { CHECKPOINTS_ONE } from "./checkpoints-one.js";
import { CHECKPOINTS_TWO } from "./checkpoints-two.js";

const STORAGE_KEY = "eigenwarp-checkpoints";
const CHECKPOINTS = { ...CHECKPOINTS_ONE, ...CHECKPOINTS_TWO };

const solvedIds = readSolvedIds();

/**
 * Reads the solved questions. Some browsers block storage, so a failure
 * simply means that the counter starts at 0.
 */
function readSolvedIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(ids)) {
      return new Set(ids.filter((id) => typeof id === "string"));
    }
  } catch (error) {
    console.warn("Could not read the checkpoints:", error);
  }
  return new Set();
}

/**
 * Returns the questions of a chapter. Each one has an id for the storage.
 */
export function listCheckpoints(chapter) {
  return CHECKPOINTS[chapter.slug].map((entry, index) => ({ ...entry, id: chapter.slug + "-" + (index + 1) }));
}

export function isCheckpointSolved(entry) {
  return solvedIds.has(entry.id);
}

export function markCheckpointSolved(entry) {
  solvedIds.add(entry.id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...solvedIds]));
  } catch (error) {
    console.warn("Could not store the checkpoints:", error);
  }
}
