// All chapters, in reading order.

import { DETERMINANTS } from "./determinants.js";
import { EIGENVALUES } from "./eigenvalues.js";
import { ORTHOGONALITY } from "./orthogonality.js";
import { SVD } from "./svd.js";
import { SYSTEMS } from "./systems.js";
import { TRANSFORMATIONS } from "./transformations.js";
import { VECTOR_SPACES } from "./vector-spaces.js";

export const CHAPTERS = [
  SYSTEMS,
  TRANSFORMATIONS,
  DETERMINANTS,
  VECTOR_SPACES,
  ORTHOGONALITY,
  EIGENVALUES,
  SVD,
];

// Every chapter says which part it belongs to, 1 or 2.
export const PARTS = [
  { number: 1, title: "Part I. Concrete geometry and matrix algebra", note: "Linear Algebra I core" },
  { number: 2, title: "Part II. Abstract spaces, orthogonality and spectral structure", note: "Honors and Linear Algebra II" },
];

// Chapters that were renamed. Links to the old names still work.
const OLD_SLUGS = { matrices: "transformations" };

/**
 * Returns the chapter with this name in the address, or undefined.
 */
export function findChapter(slug) {
  let currentSlug = slug;
  if (Object.hasOwn(OLD_SLUGS, slug)) {
    currentSlug = OLD_SLUGS[slug];
  }
  return CHAPTERS.find((chapter) => chapter.slug === currentSlug);
}

/**
 * Returns the chapter and the section that a topic belongs to.
 */
export function findSection(slug, sectionId) {
  const chapter = findChapter(slug);
  if (!chapter) {
    return null;
  }
  const section = chapter.sections.find((candidate) => candidate.id === sectionId);
  if (!section) {
    return null;
  }
  return { chapter: chapter, section: section };
}

/**
 * Returns the sections that a section builds on, as { chapter, section }.
 * Their names are in its list "uses".
 */
export function listPrerequisites(section) {
  return (section.uses || []).map((name) => {
    const [slug, sectionId] = name.split("/");
    return findSection(slug, sectionId);
  });
}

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
