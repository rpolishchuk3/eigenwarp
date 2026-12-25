// Turns the blocks of a chapter from js/chapters/ into page elements.

import { LABS } from "../labs/index.js";
import { renderFormula } from "../math-text.js";
import { addElement } from "./elements.js";

// A formula that is wider than a phone scrolls sideways. Only then it can get
// the focus, so that the arrow keys can scroll it.
const formulaSizes = new ResizeObserver((entries) => {
  for (const { target } of entries) {
    if (target.scrollWidth > target.clientWidth) {
      target.tabIndex = 0;
    } else {
      target.removeAttribute("tabindex");
    }
  }
});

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
export function addBlock(parent, block) {
  if (block.type === "paragraph") {
    addElement(parent, "p", "", block.text);
  } else if (block.type === "formula") {
    const box = addElement(parent, "div", "formula-block");
    renderFormula(box, block.latex, true);
    formulaSizes.observe(box);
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
