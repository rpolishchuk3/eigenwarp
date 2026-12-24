// One Pause and Check question inside a chapter.

import { markCheckpointSolved } from "../chapters/checkpoints.js";
import { shuffle } from "../practice/random.js";
import { addButton, addElement } from "./elements.js";

/**
 * Adds a question to the page. The first click on an option shows if it is
 * correct, and why. onSolved runs when the first click was right.
 */
export function addCheckpointCard(parent, entry, title, onSolved) {
  const card = addElement(parent, "section", "checkpoint");
  addElement(card, "h3", "", title);
  addElement(card, "p", "", entry.text);
  const list = addElement(card, "div", "checkpoint-options");
  const result = addElement(card, "div", "checkpoint-result");
  result.setAttribute("aria-live", "polite");
  const actions = addElement(card, "div", "card-actions");

  function showResult(chosenButton, chosenOption, buttons) {
    const correctOption = entry.options[0];
    for (const { button, option } of buttons) {
      button.disabled = true;
      button.classList.toggle("is-correct", option === correctOption);
    }

    if (chosenOption === correctOption) {
      addElement(result, "p", "feedback is-correct", "✓ Correct.");
      addElement(result, "p", "", correctOption[1]);
      markCheckpointSolved(entry);
      onSolved();
    } else {
      chosenButton.classList.add("is-wrong");
      addElement(result, "p", "feedback is-wrong", "✕ Not this one.");
      addElement(result, "p", "", chosenOption[1]);
      addElement(result, "p", "", "The marked answer is correct. " + correctOption[1]);
    }

    if (entry.hasLab) {
      addButton(actions, "Test it in the lab ↑", scrollToLab);
    }
    addButton(actions, "Reset question", showQuestion);
  }

  function scrollToLab() {
    const lab = document.querySelector("#section-" + entry.sectionId + " .lab");
    lab.scrollIntoView({ block: "center" });
  }

  /**
   * Shows the options in a new order, without an answer.
   */
  function showQuestion() {
    const isReset = list.children.length > 0;
    list.replaceChildren();
    result.replaceChildren();
    actions.replaceChildren();
    const buttons = shuffle(entry.options).map((option) => {
      const button = addButton(list, option[0], () => showResult(button, option, buttons));
      return { button: button, option: option };
    });

    // The reset button is gone now, so move the focus to the first option.
    if (isReset) {
      buttons[0].button.focus();
    }
  }

  showQuestion();
}
