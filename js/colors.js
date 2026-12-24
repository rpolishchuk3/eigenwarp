// The colours of the graph. They are defined once, in css/style.css, so the
// graph, the formulas and the panel always match.

const styles = getComputedStyle(document.documentElement);

/**
 * Returns the value of a colour variable from css/style.css.
 */
function readColor(name) {
  return styles.getPropertyValue(name).trim();
}

export const COLORS = {
  graphBackground: readColor("--graph-background-color"),
  originalGrid: readColor("--original-grid-color"),
  transformedGrid: readColor("--transformed-grid-color"),
  transformedAxis: readColor("--transformed-axis-color"),
  axis: readColor("--axis-color"),
  text: readColor("--text-color"),
  mutedText: readColor("--muted-text-color"),
  iHat: readColor("--i-hat-color"),
  jHat: readColor("--j-hat-color"),
  inputVector: readColor("--input-vector-color"),
  outputVector: readColor("--output-vector-color"),
  eigenvector: readColor("--eigenvector-color"),
  columnSpace: readColor("--column-space-color"),
  nullSpace: readColor("--null-space-color"),
  area: readColor("--area-color"),
  flippedArea: readColor("--flipped-area-color"),
};
