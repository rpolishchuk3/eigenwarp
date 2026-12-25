// Moves the arrow tips of a graph with the keyboard.
//
// Every tip that can be dragged has a small button on top of it. The mouse
// never touches it. With the Tab key it gets the focus, and then the arrow
// keys move the tip.

import { formatNumber } from "./number-format.js";
import { mathToScreen } from "./view.js";

// How the arrow keys move a point, in steps to the right and up.
const DIRECTIONS = {
  ArrowRight: { x: 1, y: 0 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowUp: { x: 0, y: 1 },
  ArrowDown: { x: 0, y: -1 },
};

// With the Shift key a tip moves this many steps at once.
const LARGE_STEP = 10;

/**
 * Adds the buttons to a graph.
 *
 * getHandles   returns [{ title, point, move }] for the current picture
 * getStep      returns how far one key press moves a tip
 *
 * Returns a function that puts the buttons on the tips. It takes the view.
 */
export function createHandleButtons(parent, getHandles, getStep) {
  const buttons = [];

  function addButton() {
    const button = document.createElement("button");
    const position = buttons.length;
    button.type = "button";
    button.className = "handle-button";
    button.addEventListener("keydown", (event) => {
      const direction = DIRECTIONS[event.key];
      if (!direction) {
        return;
      }

      // The page would scroll with the same keys.
      event.preventDefault();
      let step = getStep();
      if (event.shiftKey) {
        step = step * LARGE_STEP;
      }
      const handle = getHandles()[position];
      handle.move({
        x: Number((handle.point.x + direction.x * step).toPrecision(10)),
        y: Number((handle.point.y + direction.y * step).toPrecision(10)),
      });
    });
    parent.append(button);
    buttons.push(button);
  }

  return (view) => {
    const handles = getHandles();
    while (buttons.length < handles.length) {
      addButton();
    }
    buttons.forEach((button, index) => {
      button.hidden = index >= handles.length;
      if (index < handles.length) {
        const { title, point } = handles[index];
        const pixel = mathToScreen(view, point);
        const place = "(" + formatNumber(point.x) + ", " + formatNumber(point.y) + ")";
        const label = title + " at " + place + ". Move it with the arrow keys.";
        if (button.getAttribute("aria-label") !== label) {
          button.setAttribute("aria-label", label);
        }
        button.style.transform = "translate(" + pixel.x + "px, " + pixel.y + "px) translate(-50%, -50%)";
      }
    });
  };
}
