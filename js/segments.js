// A row of buttons of which exactly one is pressed.

import { renderTextWithMath } from "./math-text.js";
import { requestRender } from "./render-loop.js";
import { speakText } from "./spoken-math.js";

/**
 * Adds the row. choices is a list of { value, name }, where the name may
 * contain LaTeX. Returns a function that marks the button of the given value.
 */
export function createSegments(parent, label, choices, onChoose) {
  const group = document.createElement("div");
  group.className = "segments";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", label);
  parent.append(group);

  const buttons = choices.map((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    renderTextWithMath(button, choice.name);
    button.setAttribute("aria-label", speakText(choice.name));
    button.addEventListener("click", () => {
      onChoose(choice.value);
      requestRender();
    });
    group.append(button);
    return button;
  });

  return (value) => {
    buttons.forEach((button, index) => button.setAttribute("aria-pressed", String(choices[index].value === value)));
  };
}
