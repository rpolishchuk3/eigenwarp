// One chapter as a readable page, with an outline, labs and proofs.

import { isCheckpointSolved, listCheckpoints } from "../chapters/checkpoints.js";
import { CHAPTERS, collectCourses, findChapter, listPrerequisites, PARTS } from "../chapters/index.js";
import { createCourseMenu } from "../course-menu.js";
import { createCourseTags, describeOtherCourses, getTrackName, isInTrack } from "../course-track.js";
import { TOPICS } from "../practice/topics.js";
import { addBlock } from "./chapter-blocks.js";
import { addCheckpointCard } from "./checkpoint-card.js";
import { addElement, addLink } from "./elements.js";
import { BOOKS } from "./sources.js";

const outline = document.getElementById("chapter-outline");
const article = document.getElementById("chapter-article");

// The chapter now on the page. It is kept so that jumping between sections
// does not rebuild the labs and lose their state.
let shownChapter = null;

/**
 * Lists the sections that should be read first.
 */
function addPrerequisites(parent, section) {
  const places = listPrerequisites(section);
  if (places.length === 0) {
    return;
  }
  const line = addElement(parent, "p", "hint", "Builds on: ");
  places.forEach((place, index) => {
    if (index > 0) {
      line.append(", ");
    }
    addLink(line, "", place.section.title, "#/chapters/" + place.chapter.slug + "/" + place.section.id);
  });
}

/**
 * Returns the sections of the chosen course in this chapter that build on
 * the given one.
 */
function listDependents(chapter, section) {
  return chapter.sections.filter((other) => {
    return isInTrack(other.courses) && listPrerequisites(other).some((place) => place.section === section);
  });
}

/**
 * Links to the practice topics of a section.
 */
function addPracticeLinks(parent, chapter, section) {
  const topics = TOPICS.filter((topic) => {
    return topic.places.some(([slug, sectionId]) => slug === chapter.slug && sectionId === section.id);
  });
  if (topics.length === 0) {
    return;
  }
  const box = addElement(parent, "nav", "section-practice");
  box.setAttribute("aria-label", "Practice for " + section.title);
  addElement(box, "p", "", "Practice this");
  const list = addElement(box, "ul");
  for (const topic of topics) {
    addLink(addElement(list, "li"), "", topic.title, "#/practice/" + topic.id);
  }
}

/**
 * Adds a section. Sections outside the chosen course start closed, unless
 * another section of the course needs them.
 */
function addSection(chapter, section, checkpoints, onSolved) {
  const element = addElement(article, "section", "chapter-section");
  element.id = "section-" + section.id;
  element.dataset.lesson = chapter.slug + "/" + section.id;
  addElement(element, "h2", "", section.title);
  element.append(createCourseTags(section.courses));
  addPrerequisites(element, section);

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
    addPracticeLinks(content, chapter, section);
    element.append(content);
  };

  if (isInTrack(section.courses)) {
    addContent();
    return;
  }
  const dependents = listDependents(chapter, section);
  if (dependents.length > 0) {
    const names = dependents.map((other) => "\u201c" + other.title + "\u201d").join(" and ");
    addElement(element, "p", "hint", "The catalogue does not name this topic for " + getTrackName() + ", but " + names + " needs it.");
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
    if (!isInTrack(section.courses) && listDependents(chapter, section).length === 0) {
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
    addSection(chapter, section, listCheckpoints(chapter), showProgress);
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
