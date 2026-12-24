// Chooses between the light and the dark theme. The colours are in css/style.css.
//
// This is a plain script that runs before the page appears. A module would run
// later, and dark mode would start with a white flash.

const THEME_STORAGE_KEY = "eigenwarp-theme";
const THEME_CHOICES = ["system", "light", "dark"];
const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");

let themeChoice = readStoredTheme();

/**
 * Reads the remembered choice. Some browsers block storage, so a failure
 * simply means that the app follows the system.
 */
function readStoredTheme() {
  try {
    const storedChoice = localStorage.getItem(THEME_STORAGE_KEY);
    if (THEME_CHOICES.includes(storedChoice)) {
      return storedChoice;
    }
  } catch (error) {
    console.warn("Could not read the theme:", error);
  }
  return "system";
}

function storeTheme() {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, themeChoice);
  } catch (error) {
    console.warn("Could not store the theme:", error);
  }
}

/**
 * Puts the theme on the html element and tells the graphs to redraw.
 */
function applyTheme() {
  let isDark = themeChoice === "dark";
  if (themeChoice === "system") {
    isDark = darkModeQuery.matches;
  }

  if (isDark) {
    document.documentElement.dataset.theme = "dark";
  } else {
    document.documentElement.dataset.theme = "light";
  }
  window.dispatchEvent(new Event("themechange"));
}

/**
 * Connects the menu in the top bar once the page has it.
 */
function connectThemeMenu() {
  const themeMenu = document.getElementById("theme-select");
  themeMenu.value = themeChoice;
  themeMenu.addEventListener("change", () => {
    themeChoice = themeMenu.value;
    storeTheme();
    applyTheme();
  });
}

applyTheme();
darkModeQuery.addEventListener("change", applyTheme);
document.addEventListener("DOMContentLoaded", connectThemeMenu);
