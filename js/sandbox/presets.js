// Ready-made matrices for the sandbox. Each preset belongs to a section of a
// chapter, and takes its course labels from there.

import { CHAPTERS, findSection } from "../chapters/index.js";
import { isInTrack } from "../course-track.js";

const PRESETS = [
  { name: "A mix of two columns", place: ["systems", "vectors"], matrix: [2, -1, 1, 1], testVector: [1, 1], layers: ["grid", "testVector"] },
  { name: "One solution", place: ["systems", "two-pictures"], mode: "system", matrix: [2, -1, 1, 1], target: [1, 5] },
  { name: "No solution", place: ["systems", "two-pictures"], mode: "system", matrix: [1, 2, 0.5, 1], target: [1, 3] },
  { name: "A line of solutions", place: ["systems", "solution-sets"], mode: "system", systemView: "row", matrix: [1, 2, 0.5, 1], target: [2, 1] },

  { name: "Identity", place: ["transformations", "linear-maps"], matrix: [1, 0, 0, 1], layers: ["grid", "area"] },
  { name: "Rotate 90°", place: ["transformations", "linear-maps"], matrix: [0, -1, 1, 0], layers: ["grid", "area"] },
  { name: "Shear", place: ["transformations", "linear-maps"], matrix: [1, 1, 0, 1], layers: ["grid", "area"] },
  { name: "Reflect", place: ["transformations", "linear-maps"], matrix: [1, 0, 0, -1], layers: ["grid", "area"] },
  { name: "Stretch and squash", place: ["transformations", "linear-maps"], matrix: [2, 0, 0, 0.5], layers: ["grid", "area", "circle"] },
  { name: "Order matters, BA ≠ AB", place: ["transformations", "composition"], mode: "compose", matrix: [0, -1, 1, 0], secondMatrix: [1, 1, 0, 1], layers: ["grid", "area", "testVector"] },
  { name: "The inverse undoes A", place: ["transformations", "inverses"], mode: "compose", matrix: [2, 1, 1, 1], secondMatrix: [1, -1, -1, 2], layers: ["grid", "area", "testVector"] },
  { name: "Singular collapse, det = 0", place: ["transformations", "inverses"], matrix: [1, 2, 0.5, 1], layers: ["grid", "testVector"] },
  { name: "Null space through (1, 1)", place: ["transformations", "four-subspaces"], matrix: [1, -1, 2, -2], layers: ["grid", "subspaces"] },

  { name: "Doubles areas and flips", place: ["determinants", "signed-area"], matrix: [0, 1, 2, 0], layers: ["grid", "area"] },
  { name: "Slides shapes, det = 1", place: ["determinants", "row-operations"], matrix: [1, 2, 0, 1], layers: ["grid", "area"] },
  { name: "Determinants multiply, 2 · 3 = 6", place: ["determinants", "multiplicativity"], mode: "compose", matrix: [2, 0, 0, 1.5], secondMatrix: [1, -1, 1, 1], layers: ["grid", "area"] },

  { name: "A slanted basis", place: ["vector-spaces", "coordinates"], mode: "basis", matrix: [2, 1, 1, 2], basis: [2, -1, 1, 1], testVector: [3, 3], layers: ["grid"] },
  { name: "A basis of eigenvectors", place: ["vector-spaces", "change-of-basis"], mode: "basis", matrix: [2, 1, 1, 2], basis: [1, -1, 1, 1], testVector: [1, 3], layers: ["grid", "eigenvectors"] },

  { name: "Projection onto y = x", place: ["orthogonality", "dot-products"], matrix: [0.5, 0.5, 0.5, 0.5], layers: ["grid", "testVector", "subspaces"] },
  { name: "Rotation with 3-4-5 entries", place: ["orthogonality", "projections"], matrix: [0.6, -0.8, 0.8, 0.6], layers: ["grid", "circle"] },
  { name: "Perpendicular columns, not orthogonal", place: ["orthogonality", "projections"], matrix: [1, -1, 1, 1], layers: ["grid", "circle"] },

  { name: "Two eigenvector lines", place: ["eigenvalues", "eigenvalues"], matrix: [3, 1, 0, 2], layers: ["grid", "eigenvectors", "testVector"] },
  { name: "Eigenvalue 0", place: ["eigenvalues", "eigenvalues"], matrix: [2, 1, 2, 1], layers: ["grid", "eigenvectors", "subspaces"] },
  { name: "Irrational eigenvalues", place: ["eigenvalues", "diagonalization"], matrix: [1, 1, 1, 0], layers: ["grid", "eigenvectors"] },
  { name: "Complex spiral", place: ["eigenvalues", "powers"], matrix: [1, -1, 1, 1], layers: ["grid", "eigenvectors", "circle"] },
  { name: "Defective Jordan block", place: ["eigenvalues", "jordan-form"], matrix: [2, 1, 0, 2], layers: ["grid", "eigenvectors", "testVector"] },
  { name: "Hidden Jordan block", place: ["eigenvalues", "jordan-form"], matrix: [3, 1, -1, 1], layers: ["grid", "eigenvectors"] },
  { name: "Nilpotent, N² = 0", place: ["eigenvalues", "cayley-hamilton"], matrix: [1, -1, 1, -1], layers: ["grid", "subspaces", "eigenvectors"] },

  { name: "Symmetric, axes at 90°", place: ["svd", "spectral-theorem"], matrix: [2, 1, 1, 2], layers: ["grid", "eigenvectors", "circle"] },
  { name: "Indefinite, a saddle", place: ["svd", "quadratic-forms"], matrix: [1, 2, 2, 1], layers: ["grid", "eigenvectors"] },
  { name: "Circle to ellipse", place: ["svd", "singular-values"], matrix: [2, 1, 0.5, 1.5], layers: ["grid", "circle"] },
];

export function isPresetInTrack(preset) {
  const { section } = findSection(preset.place[0], preset.place[1]);
  return isInTrack(section.courses);
}

/**
 * Returns the presets of the chosen course as menu groups, one per chapter.
 */
export function listPresetGroups() {
  const groups = [];
  CHAPTERS.forEach((chapter, index) => {
    const presets = PRESETS.filter((preset) => preset.place[0] === chapter.slug && isPresetInTrack(preset));
    if (presets.length > 0) {
      groups.push({
        title: index + 1 + ". " + chapter.title,
        choices: presets.map((preset) => ({ value: preset.name, name: preset.name })),
      });
    }
  });
  return groups;
}

export function findPreset(name) {
  return PRESETS.find((preset) => preset.name === name);
}

/**
 * Returns the first preset of the chosen course.
 */
export function findFirstPreset() {
  return PRESETS.find(isPresetInTrack);
}
