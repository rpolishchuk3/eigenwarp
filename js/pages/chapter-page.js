// One chapter as a readable page, with an outline, labs and proofs.

import { isCheckpointSolved, listCheckpoints } from "../chapters/checkpoints.js";
import { CHAPTERS, collectCourses, findChapter, PARTS } from "../chapters/index.js";
import { createCourseMenu, createCourseTags, describeOtherCourses, getTrackName, isInTrack } from "../course-track.js";
import { LABS } from "../labs/index.js";
import { renderFormula } from "../math-text.js";
import { addCheckpointCard } from "./checkpoint-card.js";
import { addElement, addLink } from "./elements.js";
import { BOOKS } from "./sources.js";

const outline = document.getElementById("chapter-outline");
const article = document.getElementById("chapter-article");

// The chapter now on the page. It is kept so that jumping between sections
// does not rebuild the labs and lose their state.
let shownChapter = null;

function addProof(parent, steps) {
  if (steps.length === 0) {
    return;
  }
  const details = addElement(parent, "details", "proof");
  addElement(details, "summary", "", "Proof");
  const list = addElement(details, "ol");
  for (const step of steps) {
    addElement(list, "li", "", step);
  }
}

/**
 * Adds one block of a chapter. js/chapters/blocks.js describes the types.
 */
function addBlock(parent, block) {
  if (block.type === "paragraph") {
    addElement(parent, "p", "", block.text);
  } else if (block.type === "formula") {
    renderFormula(addElement(parent, "div", "formula-block"), block.latex, true);
  } else if (block.type === "theorem") {
    const box = addElement(parent, "div", "theorem");
    addElement(box, "h3", "", block.title);
    addElement(box, "p", "", block.statement);
    addProof(box, block.proof);
  } else if (block.type === "example") {
    const box = addElement(parent, "div", "example");
    addElement(box, "h3", "", "Example: " + block.title);
    for (const step of block.steps) {
      addElement(box, "p", "", step);
    }
  } else if (block.type === "mistake") {
    const box = addElement(parent, "div", "mistake");
    addElement(box, "h3", "", "Common mistake");
    addElement(box, "p", "", block.text);
  } else if (block.type === "question") {
    const details = addElement(parent, "details", "question");
    addElement(details, "summary", "", block.text);
    addElement(details, "p", "", block.answer);
  } else if (block.type === "lab") {
    parent.append(LABS[block.name]());
  }
}

/**
 * Adds a section. Sections outside the chosen course start closed.
 */
function addSection(section, checkpoints, onSolved) {
  const element = addElement(article, "section", "chapter-section");
  element.id = "section-" + section.id;
  addElement(element, "h2", "", section.title);
  element.append(createCourseTags(section.courses));

  const content = document.createElement("div");
  content.className = "section-content";
  const addContent = () => {
    for (const block of section.blocks) {
      addBlock(content, block);
    }
    for (const entry of checkpoints) {
      if (entry.sectionId === section.id && !entry.isSynthesis) {
        addCheckpointCard(content, entry, "Pause and check", onSolved);
      }
    }
    element.append(content);
  };

  if (isInTrack(section.courses)) {
    addContent();
    return;
  }
  element.classList.add("is-outside-track");
  const button = addElement(element, "button", "", "Not in " + getTrackName() + ". " + describeOtherCourses(section.courses) + ". Show it anyway");
  button.type = "button";
  button.addEventListener("click", () => {
    button.remove();
    element.classList.remove("is-outside-track");
    addContent();
  });
}

/**
 * Adds the questions at the end of the chapter, which combine its sections.
 */
function addSynthesis(checkpoints, onSolved) {
  const entries = checkpoints.filter((entry) => entry.isSynthesis);
  if (entries.length === 0) {
    return;
  }
  const section = addElement(article, "section", "chapter-section section-content");
  addElement(section, "h2", "", "Chapter check");
  addElement(section, "p", "hint", "These questions mix the sections and use mistakes that often cost marks on exams.");
  entries.forEach((entry, index) => addCheckpointCard(section, entry, "Question " + (index + 1), onSolved));
}

function addReferences(chapter) {
  const section = addElement(article, "section", "chapter-references");
  addElement(section, "h2", "", "Where to read more");
  for (const name of Object.keys(BOOKS)) {
    const places = chapter.references[name];
    if (places.length > 0) {
      const box = addElement(section, "div");
      addElement(box, "h3", "", BOOKS[name].shortName);
      const list = addElement(box, "ul");
      for (const place of places) {
        addElement(list, "li", "", place);
      }
    }
  }
  if (chapter.referenceNote) {
    addElement(section, "p", "hint", chapter.referenceNote);
  }
  const note = addElement(section, "p", "hint", "The text on this page is original. ");
  addLink(note, "", "See the full list of sources", "#/references");
}

function addChapterLinks(index) {
  const navigation = addElement(article, "nav", "chapter-links");
  navigation.setAttribute("aria-label", "Other chapters");
  if (index > 0) {
    addLink(navigation, "button", "← " + CHAPTERS[index - 1].title, "#/chapters/" + CHAPTERS[index - 1].slug);
  }
  if (index < CHAPTERS.length - 1) {
    addLink(navigation, "button", CHAPTERS[index + 1].title + " →", "#/chapters/" + CHAPTERS[index + 1].slug);
  }
}

function showOutline(chapter) {
  outline.replaceChildren();
  addLink(outline, "outline-back", "← All chapters", "#/chapters");
  const filter = addElement(outline, "div", "course-filter");
  addElement(filter, "span", "", "Course");
  createCourseMenu(addElement(filter, "div"));
  const list = addElement(outline, "ol");
  for (const section of chapter.sections) {
    const item = addElement(list, "li");
    addLink(item, "", section.title, "#/chapters/" + chapter.slug + "/" + section.id);
    if (!isInTrack(section.courses)) {
      item.classList.add("is-outside-track");
    }
  }
}

function buildChapter(chapter) {
  const index = CHAPTERS.indexOf(chapter);
  showOutline(chapter);
  article.replaceChildren();

  const header = addElement(article, "header", "chapter-header");
  addElement(header, "p", "chapter-number", PARTS[chapter.part - 1].title + ". Chapter " + (index + 1));
  addElement(header, "h1", "", chapter.title);
  addElement(header, "p", "chapter-hook", chapter.hook);
  header.append(createCourseTags(collectCourses(chapter)));
  addLink(header, "button practice-link", "Practice this chapter →", "#/practice/chapter/" + chapter.slug);

  // Count only the questions of the chosen course.
  const checkpoints = listCheckpoints(chapter).filter((entry) => {
    const section = chapter.sections.find((candidate) => candidate.id === entry.sectionId);
    return isInTrack(section.courses);
  });
  const progress = addElement(header, "p", "hint");
  const showProgress = () => {
    const solvedCount = checkpoints.filter(isCheckpointSolved).length;
    progress.textContent = "Checkpoints solved: " + solvedCount + " of " + checkpoints.length;
  };
  progress.hidden = checkpoints.length === 0;
  showProgress();

  for (const section of chapter.sections) {
    addSection(section, listCheckpoints(chapter), showProgress);
  }
  addSynthesis(checkpoints, showProgress);
  addReferences(chapter);
  addChapterLinks(index);
}

/**
 * Forgets the current chapter, so that the next visit builds it again.
 * This is needed after the course choice changes.
 */
export function resetChapterPage() {
  shownChapter = null;
}

/**
 * Shows a chapter and scrolls to a section. Returns false if the chapter
 * does not exist.
 */
export function showChapterPage(slug, sectionId) {
  const chapter = findChapter(slug);
  if (!chapter) {
    return false;
  }
  if (chapter !== shownChapter) {
    buildChapter(chapter);
    shownChapter = chapter;
  }

  const section = document.getElementById("section-" + sectionId);
  if (section) {
    section.scrollIntoView();
  } else {
    window.scrollTo(0, 0);
  }
  return true;
}

export function getChapterTitle() {
  return shownChapter.title;
}
