// Cuts shapes at the edge of the canvas.
//
// At a high zoom a line can be billions of pixels long. Browsers draw such
// lines inaccurately, and a dashed one can freeze the page. All points here
// are in pixels.

// Cut this far outside the canvas, so the cut itself is never visible.
const CLIP_MARGIN = 100;

/**
 * Returns how far a point is inside each of the four sides.
 * A negative number means that the point is outside that side.
 */
function measureSides(view, point) {
  return [
    point.x + CLIP_MARGIN,
    view.width + CLIP_MARGIN - point.x,
    point.y + CLIP_MARGIN,
    view.height + CLIP_MARGIN - point.y,
  ];
}

/**
 * Returns the point where the line from start to end crosses a side.
 */
function findCrossing(start, end, startDistance, endDistance) {
  const share = startDistance / (startDistance - endDistance);
  return {
    x: start.x + share * (end.x - start.x),
    y: start.y + share * (end.y - start.y),
  };
}

/**
 * Returns the visible part of a line, or null when all of it is off screen.
 */
export function clipLine(view, start, end) {
  let visibleStart = start;
  let visibleEnd = end;

  for (let side = 0; side < 4; side++) {
    const startDistance = measureSides(view, visibleStart)[side];
    const endDistance = measureSides(view, visibleEnd)[side];
    if (startDistance < 0 && endDistance < 0) {
      return null;
    }
    if (startDistance < 0) {
      visibleStart = findCrossing(visibleStart, visibleEnd, startDistance, endDistance);
    } else if (endDistance < 0) {
      visibleEnd = findCrossing(visibleStart, visibleEnd, startDistance, endDistance);
    }
  }
  return { start: visibleStart, end: visibleEnd };
}

/**
 * Returns the corners of the visible part of a polygon.
 * It cuts the polygon with one side of the canvas after the other.
 */
export function clipPolygon(view, corners) {
  let visibleCorners = corners;

  for (let side = 0; side < 4; side++) {
    const keptCorners = [];
    for (let index = 0; index < visibleCorners.length; index++) {
      const start = visibleCorners[index];
      const end = visibleCorners[(index + 1) % visibleCorners.length];
      const startDistance = measureSides(view, start)[side];
      const endDistance = measureSides(view, end)[side];

      if (startDistance >= 0) {
        keptCorners.push(start);
      }
      // The edge crosses this side when only one of its ends is inside.
      if (startDistance >= 0 !== endDistance >= 0) {
        keptCorners.push(findCrossing(start, end, startDistance, endDistance));
      }
    }
    visibleCorners = keptCorners;
  }
  return visibleCorners;
}
