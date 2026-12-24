// The course filter in the top bar. The choice is remembered in the browser.
//
// The topics of each course come from the University of Alberta catalogue.
// The References page links to every course description.

import { requestRender } from "./render-loop.js";

export const COURSES = ["102", "125", "126", "127", "225", "227"];
const ALL_COURSES = "all";
const STORAGE_KEY = "eigenwarp-course-track";

const select = document.getElementById("track-select");
let changeListener = null;

/**
 * Reads the remembered choice. Some browsers block storage, so a failure
 * simply means that nothing is remembered.
 */
function readStoredTrack() {
  try {
    const track = localStorage.getItem(STORAGE_KEY);
    if (COURSES.includes(track)) {
      return track;
    }
  } catch (error) {
    console.warn("Could not read the course track:", error);
  }
  return ALL_COURSES;
}

function storeTrack(track) {
  try {
    localStorage.setItem(STORAGE_KEY, track);
  } catch (error) {
    console.warn("Could not store the course track:", error);
  }
}

/**
 * Returns true when something tagged with these courses fits the choice.
 */
export function isInTrack(courses) {
  return select.value === ALL_COURSES || courses.includes(select.value);
}

/**
 * Returns the chosen course as text, such as "MATH 125".
 */
export function getTrackName() {
  if (select.value === ALL_COURSES) {
    return "All courses";
  }
  return "MATH " + select.value;
}

/**
 * Creates the small labels that show which courses cover something.
 */
export function createCourseTags(courses) {
  const container = document.createElement("div");
  container.className = "course-tags";

  let names = courses.map((course) => "MATH " + course);
  if (names.length === 0) {
    names = ["Extra topic"];
  }
  for (const name of names) {
    const tag = document.createElement("span");
    tag.textContent = name;
    container.append(tag);
  }
  return container;
}

/**
 * Starts the filter. onChange runs whenever the user picks another course.
 */
export function connectCourseTrack(onChange) {
  changeListener = onChange;
  select.value = readStoredTrack();
  select.addEventListener("change", () => {
    storeTrack(select.value);
    changeListener();
    requestRender();
  });
}
