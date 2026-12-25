// The FAQ page: a search box over the questions and the lessons.

import { CHAPTERS } from "../chapters/index.js";
import { QUESTIONS } from "../faq/questions.js";
import { createSandboxAddress } from "../sandbox/link.js";
import { addButton, addElement, addLink } from "./elements.js";

const page = document.getElementById("faq-page");

// More lessons than this would push the questions off the screen.
const MAX_LESSONS = 5;

/**
 * Returns text for the search: lower case, without LaTeX marks and accents.
 */
function simplifyText(text) {
  return text
    .toLowerCase()
    .replace(/\\[a-z]+/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function describeCount(count, name) {
  if (count === 1) {
    return "1 " + name;
  }
  return count + " " + name + "s";
}

function addQuestionCard(parent, entry) {
  const card = addElement(parent, "details", "faq-card");
  addElement(card, "summary", "", entry.question);
  const content = addElement(card, "div", "faq-answer");
  addElement(content, "p", "", entry.answer);
  if (entry.sandbox) {
    addLink(content, "button", "See this in Sandbox", createSandboxAddress({ ...entry.sandbox, origin: "faq" }));
  }
  return {
    element: card,
    searchText: simplifyText([entry.question, entry.answer, entry.keywords].join(" ")),
  };
}

/**
 * Returns every lesson with its title and its whole text, for the search.
 */
function listLessons() {
  return CHAPTERS.flatMap((chapter) => {
    return chapter.sections.map((section) => ({
      title: section.title,
      chapterTitle: chapter.title,
      address: "#/chapters/" + chapter.slug + "/" + section.id,
      titleText: simplifyText(section.title),
      searchText: simplifyText(section.title + " " + JSON.stringify(section.blocks)),
    }));
  });
}

/**
 * Returns the lessons with every word of the search. Lessons with the words
 * in their title come first.
 */
function findLessons(lessons, words) {
  const hasWords = (text) => words.every((word) => text.includes(word));
  const matches = lessons.filter((lesson) => hasWords(lesson.searchText));
  const inTitle = matches.filter((lesson) => hasWords(lesson.titleText));
  const inText = matches.filter((lesson) => !hasWords(lesson.titleText));
  return [...inTitle, ...inText].slice(0, MAX_LESSONS);
}

/**
 * Builds the page on the first visit. It is kept after that, so the search
 * and the open answers are still there when the reader comes back.
 */
export function showFaqPage() {
  if (page.children.length > 0) {
    return;
  }

  const column = addElement(page, "div", "faq-column");
  addElement(column, "h1", "", "Frequently Asked Questions");
  addElement(column, "p", "faq-intro", "Plain-English answers to the biggest roadblocks in Linear Algebra I and II.");

  const tools = addElement(column, "div", "faq-tools");
  const search = addElement(tools, "input", "faq-search");
  search.type = "search";
  search.maxLength = 100;
  search.placeholder = "Search (determinant, Gram-Schmidt, inverse)";
  search.setAttribute("aria-label", "Search questions and lessons");
  const toggleButton = addButton(tools, "Expand all", toggleAll);

  const status = addElement(column, "p", "hint");
  status.setAttribute("role", "status");
  const lessons = listLessons();
  const lessonBox = addElement(column, "section", "faq-lessons");
  addElement(lessonBox, "h2", "", "Lessons");
  const lessonList = addElement(lessonBox, "ul");
  const list = addElement(column, "div", "faq-list");
  const cards = QUESTIONS.map((entry) => addQuestionCard(list, entry));

  const emptyState = addElement(column, "div", "faq-empty");
  addElement(emptyState, "p", "", "Nothing matches your search. Try one short word, such as span or rank.");
  addButton(emptyState, "Clear the search", () => {
    search.value = "";
    showMatches();
    search.focus();
  });

  function listVisibleCards() {
    return cards.filter((card) => !card.element.hidden);
  }

  function updateToggle() {
    const areAllOpen = listVisibleCards().every((card) => card.element.open);
    toggleButton.textContent = "Expand all";
    if (areAllOpen) {
      toggleButton.textContent = "Collapse all";
    }
  }

  function toggleAll() {
    const visibleCards = listVisibleCards();
    const areAllOpen = visibleCards.every((card) => card.element.open);
    for (const card of visibleCards) {
      card.element.open = !areAllOpen;
    }
    updateToggle();
  }

  /**
   * Lists the lessons for the search. Without a search there are none.
   */
  function showLessons(words) {
    let matches = [];
    if (search.value.trim() !== "") {
      matches = findLessons(lessons, words);
    }
    lessonList.replaceChildren();
    for (const lesson of matches) {
      const item = addElement(lessonList, "li");
      addLink(item, "", lesson.title, lesson.address);
      addElement(item, "p", "hint", lesson.chapterTitle);
    }
    lessonBox.hidden = matches.length === 0;
    return matches.length;
  }

  /**
   * Shows the questions that contain every word of the search.
   */
  function showMatches() {
    const words = simplifyText(search.value).split(" ");
    for (const card of cards) {
      card.element.hidden = !words.every((word) => card.searchText.includes(word));
    }

    const count = listVisibleCards().length;
    const lessonCount = showLessons(words);
    status.textContent = describeCount(count, "question");
    if (lessonCount > 0) {
      status.textContent = describeCount(lessonCount, "lesson") + " and " + describeCount(count, "question");
    }
    emptyState.hidden = count + lessonCount > 0;
    toggleButton.disabled = count === 0;
    updateToggle();
  }

  search.addEventListener("input", showMatches);
  for (const card of cards) {
    card.element.addEventListener("toggle", updateToggle);
  }
  showMatches();
}
