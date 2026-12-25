// A small graph for the labs inside the chapters. Each lab says what to draw,
// which points can be dragged, and which labels to show.

import { COLORS } from "../colors.js";
import { drawAxisLabels, drawOriginalGrid } from "../drawing.js";
import { createHandleButtons } from "../handle-buttons.js";
import { estimateWidth, LABEL_WIDTH, placeLabels } from "../label-places.js";
import { interpolateMatrices } from "../math/interpolation.js";
import { renderTextWithMath } from "../math-text.js";
import { animate, finishAnimations, GLIDE_DURATION } from "../motion.js";
import { createView, mathToScreen, screenToMath } from "../view.js";

const GRAB_DISTANCE = 26;
const SNAP_STEPS_PER_UNIT = 10;

// Every graph on the open chapter page, so a new theme can redraw them.
let labGraphs = [];

// How far above and to the right of its point a label sits, in pixels.
const LABEL_OFFSET = 18;

function snapToStep(value) {
  return Math.round(value * SNAP_STEPS_PER_UNIT) / SNAP_STEPS_PER_UNIT;
}

/**
 * Redraws all graphs that are still on the page and forgets the others.
 */
export function redrawLabGraphs() {
  labGraphs = labGraphs.filter((graph) => graph.canvas.isConnected);
  for (const graph of labGraphs) {
    graph.redraw();
  }
}

/**
 * Moves a matrix to its new value in a short glide. show draws one step, and
 * onEnd updates the texts once the new matrix is reached.
 */
export function glideMatrix(start, end, show, onEnd) {
  animate(GLIDE_DURATION, (share) => show(interpolateMatrices(start, end, share)), onEnd);
}

/**
 * Adds a graph to a lab.
 *
 * options.caption       short text above the graph
 * options.description   what the graph shows, for screen readers
 * options.visibleUnits  how many units fit along the shorter side
 * options.center        the math point in the middle, the origin by default
 * options.draw          function (context, view) that draws the content
 * options.getHandles    returns [{ title, point, move }] for the draggable
 *                       points. The title is for screen readers. An optional
 *                       snap(point) pulls a dragged point to a good place.
 * options.getLabels     returns [{ latex, className, point }]
 *
 * Returns a function that redraws the graph.
 */
export function addLabCanvas(parent, options) {
  const figure = document.createElement("figure");
  figure.className = "lab-graph";
  const caption = document.createElement("figcaption");
  renderTextWithMath(caption, options.caption);
  const area = document.createElement("div");
  area.className = "lab-graph-area";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", options.description);
  area.append(canvas);
  figure.append(caption, area);
  parent.append(figure);

  const context = canvas.getContext("2d");
  const view = createView(0, 0);
  view.fixedGridStep = 1;
  if (options.center) {
    view.centerX = options.center.x;
    view.centerY = options.center.y;
  }

  const labelElements = [];
  let updateHandleButtons = null;
  if (options.getHandles) {
    updateHandleButtons = createHandleButtons(area, options.getHandles, () => 1 / SNAP_STEPS_PER_UNIT);
  }
  let draggedIndex = -1;

  function updateLabels() {
    let labels = [];
    if (options.getLabels) {
      labels = options.getLabels();
    }

    // Reuse label elements, and add new ones only when there are too few.
    while (labelElements.length < labels.length) {
      const element = document.createElement("span");
      area.append(element);
      labelElements.push(element);
    }
    const places = placeLabels(labels.map((label) => {
      const tip = mathToScreen(view, label.point);

      // A long label has to move farther, or its left half covers the arrow.
      const extraWidth = estimateWidth(label.latex) - LABEL_WIDTH;
      return { latex: label.latex, tip: tip, pixel: { x: tip.x + LABEL_OFFSET + extraWidth / 2, y: tip.y - LABEL_OFFSET } };
    }));
    for (let index = 0; index < labelElements.length; index++) {
      const element = labelElements[index];
      element.hidden = index >= labels.length;
      if (index < labels.length) {
        const label = labels[index];
        element.className = "graph-label " + label.className;
        renderTextWithMath(element, "$" + label.latex + "$");
        element.style.transform = "translate(" + places[index].x + "px, " + places[index].y + "px) translate(-50%, -50%)";
      }
    }
  }

  function redraw() {
    // A graph on a hidden page has no size, so there is nothing to draw.
    if (view.width === 0) {
      return;
    }
    context.fillStyle = COLORS.graphBackground;
    context.fillRect(0, 0, view.width, view.height);
    drawOriginalGrid(context, view);
    drawAxisLabels(context, view);
    options.draw(context, view);
    updateLabels();
    if (updateHandleButtons) {
      updateHandleButtons(view);
    }
  }

  function handleResize() {
    const pixelRatio = window.devicePixelRatio;
    view.width = canvas.clientWidth;
    view.height = canvas.clientHeight;
    view.pixelsPerUnit = Math.min(view.width, view.height) / options.visibleUnits;
    canvas.width = Math.round(view.width * pixelRatio);
    canvas.height = Math.round(view.height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    redraw();
  }

  /**
   * Returns the position of the closest handle in the list, or -1.
   */
  function findHandle(pixel) {
    let closestIndex = -1;
    let closestDistance = GRAB_DISTANCE;
    if (!options.getHandles) {
      return closestIndex;
    }

    const handles = options.getHandles();
    for (let index = 0; index < handles.length; index++) {
      const tip = mathToScreen(view, handles[index].point);
      const dx = tip.x - pixel.x;
      const dy = tip.y - pixel.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < closestDistance) {
        closestIndex = index;
        closestDistance = distance;
      }
    }
    return closestIndex;
  }

  function handlePointerDown(event) {
    finishAnimations();
    draggedIndex = findHandle({ x: event.offsetX, y: event.offsetY });
    if (draggedIndex !== -1) {
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
    }
  }

  function handlePointerMove(event) {
    // Keep the point inside the graph, so it can always be grabbed again.
    const pixel = {
      x: Math.min(Math.max(event.offsetX, 8), view.width - 8),
      y: Math.min(Math.max(event.offsetY, 8), view.height - 8),
    };
    if (draggedIndex === -1) {
      if (findHandle(pixel) === -1) {
        canvas.style.cursor = "default";
      } else {
        canvas.style.cursor = "grab";
      }
      return;
    }
    const point = screenToMath(view, pixel);
    const handle = options.getHandles()[draggedIndex];
    const snappedPoint = { x: snapToStep(point.x), y: snapToStep(point.y) };
    if (handle.snap) {
      handle.move(handle.snap(snappedPoint));
    } else {
      handle.move(snappedPoint);
    }
  }

  function handlePointerUp() {
    draggedIndex = -1;
    canvas.style.cursor = "default";
  }

  /**
   * Stops a finger on a handle from scrolling the page. A finger anywhere
   * else on the graph still scrolls.
   */
  function handleTouchStart(event) {
    const bounds = canvas.getBoundingClientRect();
    const touch = event.touches[0];
    if (findHandle({ x: touch.clientX - bounds.left, y: touch.clientY - bounds.top }) !== -1) {
      event.preventDefault();
    }
  }

  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerup", handlePointerUp);
  canvas.addEventListener("pointercancel", handlePointerUp);
  canvas.addEventListener("touchstart", handleTouchStart, { passive: false });
  new ResizeObserver(handleResize).observe(canvas);

  // Forget the graphs of chapters that were closed.
  labGraphs = labGraphs.filter((graph) => graph.canvas.isConnected);
  labGraphs.push({ canvas: canvas, redraw: redraw });
  return redraw;
}
