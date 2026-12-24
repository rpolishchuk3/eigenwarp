// The matrices and vectors that can be typed in the panel, and in which modes.

import { createEditor } from "./editors.js";
import {
  getCurrentMatrix,
  setBasis,
  setMatrix,
  setSecondMatrix,
  setTarget,
  setTestVector,
  state,
} from "./state.js";

const editors = [];

/**
 * Adds an editor that is only visible in some modes.
 */
function addEditor(modes, options) {
  const editor = createEditor(document.getElementById("editors"), options);
  editors.push({ ...editor, modes: modes });
}

export function createObjectEditors() {
  const matrixNames = ["a", "b", "c", "d"];
  const mapColumns = [
    { header: "\\hat{\\imath}", className: "i-hat-value" },
    { header: "\\hat{\\jmath}", className: "j-hat-value" },
  ];

  addEditor(["map", "system", "compose", "basis"], {
    id: "matrix",
    label: "Matrix A",
    symbol: "A",
    names: matrixNames,
    columns: mapColumns,
    read: getCurrentMatrix,
    write: setMatrix,
  });
  addEditor(["compose"], {
    id: "second",
    label: "Matrix B",
    symbol: "B",
    names: matrixNames,
    columns: mapColumns,
    read: () => state.secondMatrix,
    write: setSecondMatrix,
  });
  addEditor(["basis"], {
    id: "basis",
    label: "Matrix P",
    symbol: "P",
    names: matrixNames,
    columns: [
      { header: "\\mathbf{b}_1", className: "i-hat-value" },
      { header: "\\mathbf{b}_2", className: "j-hat-value" },
    ],
    read: () => state.basis,
    write: setBasis,
  });
  addEditor(["map", "compose", "basis"], {
    id: "vector",
    label: "Vector x",
    symbol: "\\mathbf{x}",
    names: ["x", "y"],
    columns: [{ header: "", className: "input-vector-value" }],
    read: () => state.testVector,
    write: setTestVector,
  });
  addEditor(["system"], {
    id: "target",
    label: "Vector b",
    symbol: "\\mathbf{b}",
    names: ["x", "y"],
    columns: [{ header: "", className: "target-value" }],
    read: () => state.target,
    write: setTarget,
  });
}

/**
 * Shows the editors of the open mode with the current numbers.
 */
export function updateObjects() {
  for (const editor of editors) {
    editor.element.hidden = !editor.modes.includes(state.mode);
    editor.update();
  }
}
