// Switches the panel between the Guide tab and the Inspector tab.

import { requestRender } from "./render-loop.js";
import { state } from "./state.js";

const TABS = [
  { name: "guide", button: document.getElementById("guide-tab"), content: document.getElementById("guide-content") },
  { name: "inspector", button: document.getElementById("inspector-tab"), content: document.getElementById("inspector-content") },
];

/**
 * Shows the open tab and hides the other one.
 */
export function updateTabs() {
  for (const tab of TABS) {
    const isActive = tab.name === state.activeTab;
    tab.button.setAttribute("aria-selected", String(isActive));
    tab.content.hidden = !isActive;
  }
}

function openTab(name) {
  state.activeTab = name;
  requestRender();
}

export function connectTabs() {
  for (const tab of TABS) {
    tab.button.addEventListener("click", () => openTab(tab.name));
  }
}
