// Finds places for the labels on the graph so that they do not overlap.

// The labels are about this large, in pixels.
const LABEL_HEIGHT = 26;
export const LABEL_WIDTH = 30;

// Where a label can go when its first place is taken, in degrees around the
// arrow tip. 0 is the direction of the arrow.
const TURNS = [0, 50, -50, 95, -95, 140, -140, 180];

/**
 * Returns how much space a label needs, from the length of its LaTeX.
 */
export function estimateWidth(latex) {
  const letters = latex.replace(/\\[a-zA-Z]+/g, "").replace(/[{}\s_]/g, "");
  return Math.max(LABEL_WIDTH, 13 * letters.length + 12);
}

function doOverlap(first, second) {
  const areColumnsApart = Math.abs(first.x - second.x) >= (first.width + second.width) / 2;
  const areRowsApart = Math.abs(first.y - second.y) >= LABEL_HEIGHT;
  return !areColumnsApart && !areRowsApart;
}

/**
 * Returns a pixel position for every label. labels is a list of
 * { latex, tip, pixel }, where pixel is the best place and tip is the arrow
 * tip in pixels. Labels of lines have no tip and stay where they are.
 */
export function placeLabels(labels) {
  const placed = [];
  for (const label of labels) {
    const width = estimateWidth(label.latex);
    let chosen = { x: label.pixel.x, y: label.pixel.y, width: width };
    if (label.tip) {
      const dx = label.pixel.x - label.tip.x;
      const dy = label.pixel.y - label.tip.y;
      for (const turn of TURNS) {
        const angle = (turn * Math.PI) / 180;
        const candidate = {
          x: label.tip.x + dx * Math.cos(angle) - dy * Math.sin(angle),
          y: label.tip.y + dx * Math.sin(angle) + dy * Math.cos(angle),
          width: width,
        };
        if (!placed.some((other) => doOverlap(candidate, other))) {
          chosen = candidate;
          break;
        }
      }
    }
    placed.push(chosen);
  }
  return placed;
}
