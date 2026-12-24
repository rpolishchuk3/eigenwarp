// The colours of the graph. They are defined once, in css/style.css, so the
// graph, the formulas and the panel always match.

const COLOR_VARIABLES = {
  graphBackground: "--graph-background-color",
  originalGrid: "--original-grid-color",
  transformedGrid: "--transformed-grid-color",
  transformedAxis: "--transformed-axis-color",
  axis: "--axis-color",
  text: "--text-color",
  mutedText: "--muted-text-color",
  iHat: "--i-hat-color",
  jHat: "--j-hat-color",
  inputVector: "--input-vector-color",
  outputVector: "--output-vector-color",
  target: "--target-color",
  eigenvector: "--eigenvector-color",
  columnSpace: "--column-space-color",
  nullSpace: "--null-space-color",
  area: "--area-color",
  flippedArea: "--flipped-area-color",
};

export const COLORS = {};

/**
 * Reads all colours from the stylesheet. This is slow, so it runs once at the
 * start and once per theme change, never while drawing.
 */
export function updateColors() {
  const styles = getComputedStyle(document.documentElement);
  for (const name of Object.keys(COLOR_VARIABLES)) {
    COLORS[name] = styles.getPropertyValue(COLOR_VARIABLES[name]).trim();
  }
}

updateColors();
