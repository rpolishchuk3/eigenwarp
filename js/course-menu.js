// The menu for the course filter, on every page that filters something.

import { ALL_COURSES, COURSES, getTrack, setTrack } from "./course-track.js";
import { createMenu } from "./menu.js";
import { requestRender } from "./render-loop.js";

// The menus on the pages. They always show the same choice.
let menus = [];

/**
 * Adds a menu for the course to a page.
 */
export function createCourseMenu(parent) {
  const choices = COURSES.map((course) => ({ value: course, name: "MATH " + course }));
  const menu = createMenu(parent, {
    label: "Course",
    groups: [{ choices: [{ value: ALL_COURSES, name: "All courses" }, ...choices] }],
    value: getTrack(),
    onChoose: (newTrack) => {
      menus.forEach((entry) => entry.menu.setValue(newTrack));
      setTrack(newTrack);
      requestRender();
    },
  });

  // Forget the menus of pages that were built again.
  menus = menus.filter((entry) => entry.parent.isConnected);
  menus.push({ parent: parent, menu: menu });
}
