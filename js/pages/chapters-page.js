// The list of chapters.

import { CHAPTERS, collectCourses, PARTS } from "../chapters/index.js";
import { createCourseMenu } from "../course-menu.js";
import { createCourseTags, describeOtherCourses, getTrackName, isInTrack } from "../course-track.js";
import { addElement, addLink } from "./elements.js";
import { addHomeDemo } from "./home-demo.js";

const list = document.getElementById("chapter-list");
const homeDemo = document.getElementById("home-demo");
const courseMenuParent = document.getElementById("chapters-course-menu");

/**
 * Returns the id of the first section with a lab, preferring the user's course.
 */
function findLabSection(chapter) {
  const sectionsWithLab = chapter.sections.filter((section) => section.blocks.some((block) => block.type === "lab"));
  const matchingSection = sectionsWithLab.find((section) => isInTrack(section.courses));
  if (matchingSection) {
    return matchingSection.id;
  }
  return sectionsWithLab[0].id;
}

function addChapterCard(parent, chapter) {
  const number = CHAPTERS.indexOf(chapter) + 1;
  const address = "#/chapters/" + chapter.slug;
  const sectionsInTrack = chapter.sections.filter((section) => isInTrack(section.courses));

  const card = addElement(parent, "article", "chapter-card");
  if (sectionsInTrack.length === 0) {
    card.classList.add("is-outside-track");
  }
  addElement(card, "p", "chapter-number", "Chapter " + number);
  const heading = addElement(card, "h2");
  addLink(heading, "", chapter.title, address);
  addElement(card, "p", "", chapter.hook);

  const facts = addElement(card, "ul", "chapter-facts");
  for (const fact of chapter.facts) {
    addElement(facts, "li", "", fact);
  }
  card.append(createCourseTags(collectCourses(chapter)));

  const total = chapter.sections.length;
  let countText = total + " sections";
  if (sectionsInTrack.length < total) {
    countText = sectionsInTrack.length + " of " + total + " sections are in " + getTrackName();
  }
  if (sectionsInTrack.length === 0) {
    addElement(card, "p", "track-badge", describeOtherCourses(collectCourses(chapter)));
  } else {
    addElement(card, "p", "hint", countText);
  }

  const actions = addElement(card, "div", "card-actions");
  addLink(actions, "button primary-button", "Read chapter", address);
  addLink(actions, "button", "Open a lab", address + "/" + findLabSection(chapter));
}

/**
 * Rebuilds the list for the chosen course.
 */
export function showChaptersPage() {
  list.replaceChildren();
  for (const part of PARTS) {
    const header = addElement(list, "div", "part-header");
    addElement(header, "h2", "", part.title);
    addElement(header, "p", "hint", part.note);

    const cards = addElement(list, "div", "chapter-cards");
    for (const chapter of CHAPTERS) {
      if (chapter.part === part.number) {
        addChapterCard(cards, chapter);
      }
    }
  }

  if (courseMenuParent.children.length === 0) {
    createCourseMenu(courseMenuParent);
    addHomeDemo(homeDemo);
  }
}
