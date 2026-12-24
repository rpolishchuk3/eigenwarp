// Ready-made matrices for the sandbox. The first list has quick buttons. The
// second list is the preset bank, grouped by topic and tagged by course.

export const PRESETS = [
  { name: "Rotate 90°", matrix: { a: 0, b: -1, c: 1, d: 0 } },
  { name: "Shear", matrix: { a: 1, b: 1, c: 0, d: 1 } },
  { name: "Reflect", matrix: { a: 1, b: 0, c: 0, d: -1 } },
  { name: "Scale by 2", matrix: { a: 2, b: 0, c: 0, d: 2 } },
  { name: "Stretch", matrix: { a: 2, b: 0, c: 0, d: 0.5 } },
  { name: "Project", matrix: { a: 1, b: 0, c: 0, d: 0 } },
];

const FIRST_YEAR = ["102", "125", "126", "127"];

export const PRESET_BANK = [
  {
    topic: "Systems and invertibility",
    presets: [
      { name: "Invertible matrix", courses: FIRST_YEAR, matrix: { a: 2, b: 1, c: 1, d: 1 }, layers: ["grid", "area"] },
      { name: "Singular system", courses: FIRST_YEAR, matrix: { a: 1, b: 2, c: 0.5, d: 1 }, layers: ["grid", "testVector", "subspaces"] },
      { name: "Columns are opposites", courses: FIRST_YEAR, matrix: { a: 1, b: -1, c: 2, d: -2 }, layers: ["grid", "subspaces"] },
    ],
  },
  {
    topic: "Determinants",
    presets: [
      { name: "Flips space, det = -3", courses: FIRST_YEAR, matrix: { a: 1, b: 2, c: 2, d: 1 }, layers: ["grid", "area"] },
      { name: "Slides shapes, det = 1", courses: FIRST_YEAR, matrix: { a: 1, b: 2, c: 0, d: 1 }, layers: ["grid", "area"] },
    ],
  },
  {
    topic: "Orthogonality",
    presets: [
      { name: "Rotation with 3-4-5 entries", courses: ["126", "225", "227"], matrix: { a: 0.6, b: -0.8, c: 0.8, d: 0.6 }, layers: ["grid", "circle"] },
      { name: "Projection onto the line y = x", courses: ["102", "125", "126", "225"], matrix: { a: 0.5, b: 0.5, c: 0.5, d: 0.5 }, layers: ["grid", "testVector", "subspaces"] },
      { name: "Perpendicular columns, not orthogonal", courses: ["126", "225", "227"], matrix: { a: 1, b: -1, c: 1, d: 1 }, layers: ["grid", "circle"] },
    ],
  },
  {
    topic: "Eigenvalues",
    presets: [
      { name: "Two eigenvector lines", courses: FIRST_YEAR, matrix: { a: 3, b: 1, c: 0, d: 2 }, layers: ["grid", "eigenvectors"] },
      { name: "Complex eigenvalues", courses: ["102", "125", "127"], matrix: { a: 1, b: -1, c: 1, d: 1 }, layers: ["grid", "eigenvectors", "circle"] },
      { name: "Eigenvalue 0", courses: FIRST_YEAR, matrix: { a: 2, b: 1, c: 2, d: 1 }, layers: ["grid", "eigenvectors", "subspaces"] },
      { name: "Irrational eigenvalues", courses: ["225", "227"], matrix: { a: 1, b: 1, c: 1, d: 0 }, layers: ["grid", "eigenvectors"] },
    ],
  },
  {
    topic: "Symmetric matrices",
    presets: [
      { name: "Perpendicular eigenvectors", courses: ["126", "225", "227"], matrix: { a: 2, b: 1, c: 1, d: 2 }, layers: ["grid", "eigenvectors", "circle"] },
      { name: "Saddle, one negative eigenvalue", courses: ["225"], matrix: { a: 1, b: 2, c: 2, d: 1 }, layers: ["grid", "eigenvectors"] },
    ],
  },
  {
    topic: "Canonical forms",
    presets: [
      { name: "Jordan block, defective", courses: ["227"], matrix: { a: 2, b: 1, c: 0, d: 2 }, layers: ["grid", "eigenvectors"] },
      { name: "Hidden Jordan block", courses: ["227"], matrix: { a: 3, b: 1, c: -1, d: 1 }, layers: ["grid", "eigenvectors"] },
      { name: "Nilpotent, N² = 0", courses: ["227"], matrix: { a: 1, b: -1, c: 1, d: -1 }, layers: ["grid", "subspaces", "eigenvectors"] },
    ],
  },
];
