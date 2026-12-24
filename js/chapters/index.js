// All chapters, in reading order.

import { EIGENVALUES } from "./eigenvalues.js";
import { MATRICES } from "./matrices.js";
import { ORTHOGONALITY } from "./orthogonality.js";
import { SVD } from "./svd.js";
import { SYSTEMS } from "./systems.js";

export const CHAPTERS = [SYSTEMS, MATRICES, ORTHOGONALITY, EIGENVALUES, SVD];

/**
 * Returns every course that at least one section of the chapter covers.
 */
export function collectCourses(chapter) {
  const courses = new Set();
  for (const section of chapter.sections) {
    for (const course of section.courses) {
      courses.add(course);
    }
  }
  return [...courses].sort();
}
