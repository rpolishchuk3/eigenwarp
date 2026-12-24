// The FAQ page: a search box and a list of questions that open.

import { QUESTIONS } from "../faq/questions.js";
import { createSandboxAddress } from "../sandbox/link.js";
import { addButton, addElement, addLink } from "./elements.js";

const page = document.getElementById("faq-page");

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

function addQuestionCard(parent, entry) {
  const card = addElement(parent, "details", "faq-card");
  addElement(card, "summary", "", entry.question);
  const content = addElement(card, "div", "faq-answer");
  addElement(content, "p", "", entry.answer);
  if (entry.sandbox) {
    addLink(content, "button", "See this in Sandbox ↗", createSandboxAddress(entry.sandbox));
  }
  return {
    element: card,
    searchText: simplifyText([entry.question, entry.answer, entry.keywords].join(" ")),
  };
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
  search.placeholder = "Search questions (determinant, span, inverse)";
  search.setAttribute("aria-label", "Search questions");
  const toggleButton = addButton(tools, "Expand all", toggleAll);

  const status = addElement(column, "p", "hint");
  status.setAttribute("role", "status");
  const list = addElement(column, "div", "faq-list");
  const cards = QUESTIONS.map((entry) => addQuestionCard(list, entry));

  const emptyState = addElement(column, "div", "faq-empty");
  addElement(emptyState, "p", "", "No question matches your search. Try one short word, such as span or rank.");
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
   * Shows the questions that contain every word of the search.
   */
  function showMatches() {
    const words = simplifyText(search.value).split(" ");
    for (const card of cards) {
      card.element.hidden = !words.every((word) => card.searchText.includes(word));
    }

    const count = listVisibleCards().length;
    status.textContent = count + " questions";
    if (count === 1) {
      status.textContent = "1 question";
    }
    emptyState.hidden = count > 0;
    toggleButton.disabled = count === 0;
    updateToggle();
  }

  search.addEventListener("input", showMatches);
  for (const card of cards) {
    card.element.addEventListener("toggle", updateToggle);
  }
  showMatches();
}
