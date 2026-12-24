// Ready-made matrices for the preset buttons.

export const PRESETS = [
  { name: "Rotate 90°", matrix: { a: 0, b: -1, c: 1, d: 0 } },
  { name: "Shear", matrix: { a: 1, b: 1, c: 0, d: 1 } },
  { name: "Reflect", matrix: { a: 1, b: 0, c: 0, d: -1 } },
  { name: "Scale by 2", matrix: { a: 2, b: 0, c: 0, d: 2 } },
  { name: "Stretch", matrix: { a: 2, b: 0, c: 0, d: 0.5 } },
  { name: "Project", matrix: { a: 1, b: 0, c: 0, d: 0 } },
];
