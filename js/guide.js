// The Guide tab: shows one lesson at a time and checks its challenge.

import { createCourseTags } from "./course-track.js";
import { LESSONS } from "./lessons.js";
import { renderTextWithMath, showSentences } from "./math-text.js";
import { playMatrix } from "./playback.js";
import { requestRender } from "./render-loop.js";
import { resetTestVector, showOnlyLayers, state } from "./state.js";

const lessonSelect = document.getElementById("lesson-select");
const previousButton = document.getElementById("previous-lesson-button");
const nextButton = document.getElementById("next-lesson-button");
const exampleButton = document.getElementById("example-button");
const variationButton = document.getElementById("variation-button");
const proof = document.getElementById("proof");
const challengeBox = document.getElementById("challenge");
const challengeStatus = document.getElementById("challenge-status");
const challengeSuccess = document.getElementById("challenge-success");

// The ids of the lessons whose challenge was solved since the page loaded.
const solvedLessonIds = new Set();

/**
 * Loads one of the two matrices of the current lesson and plays it.
 */
function loadLessonMatrix(choice) {
  const lesson = LESSONS[state.lessonIndex];
  showOnlyLayers(lesson.layers);

  if (choice.testVector) {
    state.testVector = { x: choice.testVector.x, y: choice.testVector.y };
  } else {
    resetTestVector();
  }
  playMatrix(choice.matrix);
}

/**
 * Opens a lesson and loads its example.
 */
function openLesson(index) {
  state.lessonIndex = index;
  proof.open = false;
  loadLessonMatrix(LESSONS[index].example);
}

/**
 * Marks the challenge as solved when its condition is met.
 */
function checkChallenge(lesson, matrix) {
  // Wait until the drag and the animation end, so that passing through the
  // answer by accident does not count.
  if (state.activeTab !== "guide" || state.dragTarget !== "none" || state.progress !== 1) {
    return;
  }
  if (lesson.challenge.isComplete(matrix, state.testVector)) {
    solvedLessonIds.add(lesson.id);
  }
}

/**
 * Shows a check mark in the lesson list next to every solved lesson.
 */
function updateLessonList() {
  for (let index = 0; index < LESSONS.length; index++) {
    const lesson = LESSONS[index];
    let text = lesson.title;
    if (solvedLessonIds.has(lesson.id)) {
      text = "✓ " + text;
    }

    const option = lessonSelect.options[index];
    if (option.textContent !== text) {
      option.textContent = text;
    }
  }
  lessonSelect.selectedIndex = state.lessonIndex;
}

/**
 * Shows the current lesson and the state of its challenge.
 */
export function updateGuide(matrix) {
  const lesson = LESSONS[state.lessonIndex];
  checkChallenge(lesson, matrix);
  updateLessonList();

  previousButton.disabled = state.lessonIndex === 0;
  nextButton.disabled = state.lessonIndex === LESSONS.length - 1;

  document.getElementById("lesson-title").textContent = lesson.title;
  document.getElementById("lesson-courses").replaceChildren(createCourseTags(lesson.courses));
  renderTextWithMath(document.getElementById("lesson-hook"), lesson.hook);
  renderTextWithMath(document.getElementById("lesson-theorem"), lesson.theorem);
  renderTextWithMath(document.getElementById("challenge-prompt"), lesson.challenge.prompt);
  if (proof.open) {
    showSentences(document.getElementById("proof-steps"), lesson.proof);
  }
  exampleButton.textContent = lesson.example.label;
  variationButton.textContent = lesson.variation.label;

  const isSolved = solvedLessonIds.has(lesson.id);
  challengeBox.classList.toggle("is-solved", isSolved);
  challengeSuccess.hidden = !isSolved;
  if (isSolved) {
    challengeStatus.textContent = "✓ Solved";
    renderTextWithMath(challengeSuccess, lesson.challenge.success);
  } else {
    challengeStatus.textContent = "Try it";
  }
}

/**
 * Fills the lesson list, with one group for each tier.
 */
function createLessonList() {
  let group = null;
  for (const lesson of LESSONS) {
    if (group === null || group.label !== lesson.tier) {
      group = document.createElement("optgroup");
      group.label = lesson.tier;
      lessonSelect.appendChild(group);
    }
    const option = document.createElement("option");
    option.textContent = lesson.title;
    group.appendChild(option);
  }
}

export function connectGuide() {
  createLessonList();
  // The proof is empty until it is opened, so draw again when that happens.
  proof.addEventListener("toggle", requestRender);

  lessonSelect.addEventListener("change", () => openLesson(lessonSelect.selectedIndex));
  previousButton.addEventListener("click", () => openLesson(state.lessonIndex - 1));
  nextButton.addEventListener("click", () => openLesson(state.lessonIndex + 1));
  exampleButton.addEventListener("click", () => loadLessonMatrix(LESSONS[state.lessonIndex].example));
  variationButton.addEventListener("click", () => loadLessonMatrix(LESSONS[state.lessonIndex].variation));
}
