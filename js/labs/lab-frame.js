// The box around every lab: title, graphs, controls, live facts and a challenge.

import { createSandboxAddress } from "../sandbox/link.js";
import { createMenu } from "../menu.js";
import { finishAnimations } from "../motion.js";
import { renderTextWithMath, showSentences } from "../math-text.js";
import { speakText } from "../spoken-math.js";

function addElement(parent, tagName, className) {
  const element = document.createElement(tagName);
  element.className = className;
  parent.append(element);
  return element;
}

/**
 * Creates an empty lab with a title and one line of instructions.
 */
export function createLabFrame(title, instructions) {
  const element = document.createElement("section");
  element.className = "lab";

  addElement(element, "p", "lab-kicker").textContent = "Interactive lab";
  renderTextWithMath(addElement(element, "h3", "lab-title"), title);
  renderTextWithMath(addElement(element, "p", "hint"), instructions);

  return {
    element: element,
    graphs: addElement(element, "div", "lab-graphs"),
    controls: addElement(element, "div", "lab-controls"),
    facts: addElement(element, "ul", "facts lab-facts"),
  };
}

export function addButton(frame, label, onClick) {
  const button = addElement(frame.controls, "button", "");
  button.type = "button";
  renderTextWithMath(button, label);
  if (label.includes("$")) {
    button.setAttribute("aria-label", speakText(label));
  }
  button.addEventListener("click", () => {
    finishAnimations();
    onClick();
  });
  return button;
}

/**
 * Adds a slider. Returns a function that sets its value from code.
 */
export function addSlider(frame, options) {
  const label = addElement(frame.controls, "label", "lab-slider");
  renderTextWithMath(addElement(label, "span", ""), options.label);

  const input = addElement(label, "input", "");
  input.type = "range";
  input.min = options.min;
  input.max = options.max;
  input.step = options.step;
  input.value = options.value;
  input.setAttribute("aria-label", speakText(options.label));

  const output = addElement(label, "output", "");
  output.textContent = input.value;
  input.addEventListener("input", () => {
    finishAnimations();
    output.textContent = input.value;
    options.onInput(Number(input.value));
  });

  return (value) => {
    input.value = value;
    output.textContent = input.value;
  };
}

/**
 * Adds a list of choices, each with a name and any value.
 */
export function addChoice(frame, labelText, choices, onChoose) {
  const box = addElement(frame.controls, "div", "lab-choice");
  renderTextWithMath(addElement(box, "span", ""), labelText);
  createMenu(box, {
    label: speakText(labelText),
    groups: [{ choices: choices.map((choice, index) => ({ value: index, name: choice.name })) }],
    value: 0,
    onChoose: (index) => {
      finishAnimations();
      onChoose(choices[index].value);
    },
  });
}

/**
 * Adds a button that opens the current matrix in the full sandbox.
 * getSandboxState returns { matrix, layers, testVector }.
 */
export function addSandboxButton(frame, getSandboxState) {
  const button = addButton(frame, "Open in full sandbox", () => {
    // js/pages/chapter-page.js writes the name of the lesson on its section.
    const section = frame.element.closest("[data-lesson]");
    location.hash = createSandboxAddress({ ...getSandboxState(), origin: section.dataset.lesson });
  });
  button.classList.add("sandbox-button");
}

export function showFacts(frame, sentences) {
  showSentences(frame.facts, sentences);
}

/**
 * Adds a challenge. Returns a function that checks it. Once solved, it stays
 * solved.
 */
export function addChallenge(frame, options) {
  const box = addElement(frame.element, "div", "challenge");
  const status = addElement(box, "p", "challenge-status");
  status.setAttribute("aria-live", "polite");
  status.textContent = "Try it";
  renderTextWithMath(addElement(box, "p", ""), options.prompt);
  const success = addElement(box, "p", "challenge-success");
  success.hidden = true;

  return () => {
    if (success.hidden && options.isComplete()) {
      box.classList.add("is-solved");
      status.textContent = "✓ Solved";
      success.hidden = false;
      renderTextWithMath(success, options.success);
    }
  };
}
