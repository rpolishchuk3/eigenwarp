// Short helpers for building pages.

import { renderTextWithMath } from "../math-text.js";
import { speakText } from "../spoken-math.js";

/**
 * Adds an element with a class and text. Text between $ signs is LaTeX.
 */
export function addElement(parent, tagName, className = "", text = "") {
  const element = document.createElement(tagName);
  if (className !== "") {
    element.className = className;
  }
  if (text !== "") {
    renderTextWithMath(element, text);
  }
  parent.append(element);
  return element;
}

export function addLink(parent, className, text, address) {
  const link = addElement(parent, "a", className, text);
  link.href = address;
  return link;
}

export function addButton(parent, text, onClick, className = "") {
  const button = addElement(parent, "button", className, text);
  button.type = "button";
  button.addEventListener("click", onClick);

  // A formula has no spoken name of its own inside a button.
  if (text.includes("$")) {
    button.setAttribute("aria-label", speakText(text));
  }
  return button;
}
