// The theme menu in the top bar. js/theme.js applies and remembers the choice.

import { createMenu } from "./menu.js";

// The symbol after each name keeps phones from drawing it as an emoji.
const CHOICES = [
  { value: "system", name: "System", shortName: "\u25D0\uFE0E" },
  { value: "light", name: "Light", shortName: "\u2600\uFE0E" },
  { value: "dark", name: "Dark", shortName: "\u263E\uFE0E" },
];

export function connectThemeMenu() {
  createMenu(document.getElementById("theme-menu"), {
    label: "Theme",
    groups: [{ choices: CHOICES }],
    value: document.documentElement.dataset.themeChoice,
    onChoose: (choice) => window.dispatchEvent(new CustomEvent("themechoice", { detail: choice })),
  });
}
