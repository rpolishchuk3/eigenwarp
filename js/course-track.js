// The course filter. The choice is remembered in the browser, and every page
// that filters something shows a menu for it.
//
// The topics of each course come from the University of Alberta catalogue.
// The References page links to every course description.

import { createMenu } from "./menu.js";
import { requestRender } from "./render-loop.js";

const COURSES = ["102", "125", "126", "127", "225", "227"];
const ALL_COURSES = "all";
const STORAGE_KEY = "eigenwarp-course-track";

let track = ALL_COURSES;
let changeListener = () => {};

// The menus on the pages. They always show the same choice.
let menus = [];

/**
 * Reads the remembered choice. Some browsers block storage, so a failure
 * simply means that nothing is remembered.
 */
function readStoredTrack() {
  try {
    const storedTrack = localStorage.getItem(STORAGE_KEY);
    if (COURSES.includes(storedTrack)) {
      return storedTrack;
    }
  } catch (error) {
    console.warn("Could not read the course track:", error);
  }
  return ALL_COURSES;
}

function storeTrack() {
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
  return track === ALL_COURSES || courses.includes(track);
}

/**
 * Returns the chosen course as text, such as "MATH 125".
 */
export function getTrackName() {
  if (track === ALL_COURSES) {
    return "All courses";
  }
  return "MATH " + track;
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
 * Returns text such as "Covered in MATH 225 / 227", for topics outside the
 * chosen course.
 */
export function describeOtherCourses(courses) {
  if (courses.length === 0) {
    return "Extra topic";
  }
  return "Covered in MATH " + courses.join(" / ");
}

/**
 * Adds a menu for the course to a page.
 */
export function createCourseMenu(parent) {
  const choices = COURSES.map((course) => ({ value: course, name: "MATH " + course }));
  const menu = createMenu(parent, {
    label: "Course",
    groups: [{ choices: [{ value: ALL_COURSES, name: "All courses" }, ...choices] }],
    value: track,
    onChoose: (newTrack) => {
      track = newTrack;
      storeTrack();
      menus.forEach((entry) => entry.menu.setValue(track));
      changeListener();
      requestRender();
    },
  });

  // Forget the menus of pages that were built again.
  menus = menus.filter((entry) => entry.parent.isConnected);
  menus.push({ parent: parent, menu: menu });
}

/**
 * Starts the filter. onChange runs whenever the user picks another course.
 */
export function connectCourseTrack(onChange) {
  track = readStoredTrack();
  changeListener = onChange;
}
