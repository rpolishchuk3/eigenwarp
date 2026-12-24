// The checkboxes that turn the layers on the graph on and off.
// One layer can have several checkboxes, and they always agree.

import { requestRender } from "../render-loop.js";
import { state } from "./state.js";

const checkboxes = document.querySelectorAll("input[data-layer]");

/**
 * Ticks each checkbox whose layer is visible.
 */
export function updateLayerCheckboxes() {
  for (const checkbox of checkboxes) {
    checkbox.checked = state.layers[checkbox.dataset.layer];
  }
}

export function connectLayerCheckboxes() {
  for (const checkbox of checkboxes) {
    checkbox.addEventListener("change", () => {
      state.layers[checkbox.dataset.layer] = checkbox.checked;
      requestRender();
    });
  }
}
