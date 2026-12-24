// The books, the course pages, and where each topic can be found.

import { CHAPTERS, collectCourses } from "../chapters/index.js";
import { createCourseTags } from "../course-track.js";
import { addElement, addLink } from "./elements.js";
import { BOOKS, COURSE_PAGES, createCatalogueLink } from "./sources.js";

const content = document.getElementById("references-content");

function addBooks() {
  addElement(content, "h2", "", "Books");
  for (const book of Object.values(BOOKS)) {
    const box = addElement(content, "div", "reference");
    addElement(box, "p", "reference-title", book.citation);
    addElement(box, "p", "hint", book.note);
    if (book.link !== null) {
      addLink(box, "", book.link, book.link);
    }
  }
}

function addSectionTable() {
  addElement(content, "h2", "", "Sections by chapter");
  const table = addElement(content, "table");
  const headRow = addElement(addElement(table, "thead"), "tr");
  addElement(headRow, "th", "", "Eigenwarp chapter");
  for (const book of Object.values(BOOKS)) {
    addElement(headRow, "th", "", book.shortName);
  }

  const body = addElement(table, "tbody");
  for (const chapter of CHAPTERS) {
    const row = addElement(body, "tr");
    const name = "Chapter " + (CHAPTERS.indexOf(chapter) + 1) + ". " + chapter.title;
    const titleCell = addElement(row, "th");
    addLink(titleCell, "", name, "#/chapters/" + chapter.slug);
    titleCell.append(createCourseTags(collectCourses(chapter)));
    for (const [book, { shortName }] of Object.entries(BOOKS)) {
      const cell = addElement(row, "td");

      // On phones the cells are stacked, and each one shows its book.
      cell.dataset.book = shortName;
      if (chapter.references[book].length === 0) {
        cell.textContent = "Not covered";
      }
      for (const place of chapter.references[book]) {
        addElement(cell, "div", "", place);
      }
    }
  }
}

function addCourses() {
  addElement(content, "h2", "", "Courses");
  addElement(
    content,
    "p",
    "",
    "The course labels follow the descriptions in the University of Alberta catalogue, checked in December 2026. Your instructor may cover topics in a different order. Eigenwarp is a student project and not an official course resource."
  );
  const list = addElement(content, "ul");
  for (const course of COURSE_PAGES) {
    const item = addElement(list, "li");
    addLink(item, "", "MATH " + course.code + ", " + course.title, createCatalogueLink(course.code));
  }
}

/**
 * Builds the page on the first visit.
 */
export function showReferencesPage() {
  if (content.children.length === 0) {
    addBooks();
    addSectionTable();
    addCourses();
  }
}
