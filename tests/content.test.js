// The chapters, checkpoints, questions and links of the app.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { listCheckpoints } from "../js/chapters/checkpoints.js";
import { CHAPTERS, findSection, listPrerequisites } from "../js/chapters/index.js";
import { COURSES } from "../js/course-track.js";
import { QUESTIONS } from "../js/faq/questions.js";
import { findPage } from "../js/lesson-links.js";
import { TOPICS } from "../js/practice/topics.js";
import { assertFormula, assertText } from "./latex.js";

const LAB_INDEX = readFileSync(new URL("../js/labs/index.js", import.meta.url), "utf8");

function checkBlock(block, place) {
  if (block.type === "formula") {
    assertFormula(block.latex);
  } else if (block.type === "lab") {
    assert.ok(LAB_INDEX.includes(block.name + ":") || LAB_INDEX.includes('"' + block.name + '":'), place + " has the lab " + block.name);
  } else if (block.type === "example") {
    [block.title, ...block.steps].forEach(assertText);
  } else if (block.type === "theorem") {
    [block.title, block.statement, ...block.proof].forEach(assertText);
  } else if (block.type === "question") {
    [block.text, block.answer].forEach(assertText);
  } else {
    assertText(block.text);
  }
}

test("every section can be drawn and has a course", () => {
  for (const chapter of CHAPTERS) {
    [chapter.title, chapter.hook, ...chapter.facts].forEach(assertText);
    const ids = chapter.sections.map((section) => section.id);
    assert.equal(new Set(ids).size, ids.length, chapter.slug);
    for (const section of chapter.sections) {
      const place = chapter.slug + "/" + section.id;
      assertText(section.title);
      assert.ok(section.courses.length > 0, place);
      assert.ok(section.courses.every((course) => COURSES.includes(course)), place);
      section.blocks.forEach((block) => checkBlock(block, place));
    }
  }
});

test("every prerequisite exists and no section builds on itself", () => {
  const listAll = (section, seen) => {
    for (const place of listPrerequisites(section)) {
      assert.ok(place !== null, section.id);
      assert.ok(!seen.includes(place.section), "circle at " + section.id);
      listAll(place.section, [...seen, place.section]);
    }
  };
  for (const chapter of CHAPTERS) {
    chapter.sections.forEach((section) => listAll(section, [section]));
  }
});

test("a student of any course can reach every prerequisite", () => {
  // A prerequisite is in the course too, or the page of the chapter opens it.
  for (const course of COURSES) {
    for (const chapter of CHAPTERS) {
      for (const section of chapter.sections.filter((candidate) => candidate.courses.includes(course))) {
        for (const place of listPrerequisites(section)) {
          const isInSameChapter = place.chapter === chapter;
          const isLinked = findPage(place.chapter.slug + "/" + place.section.id) !== null;
          assert.ok(isInSameChapter || isLinked, course + ": " + section.id);
        }
      }
    }
  }
});

test("every section has a checkpoint with one correct answer and reasons", () => {
  for (const chapter of CHAPTERS) {
    const checkpoints = listCheckpoints(chapter);
    for (const section of chapter.sections) {
      const own = checkpoints.filter((entry) => entry.sectionId === section.id && !entry.isSynthesis);
      assert.ok(own.length > 0, chapter.slug + "/" + section.id);
      if (own.some((entry) => entry.hasLab)) {
        assert.ok(section.blocks.some((block) => block.type === "lab"), section.id);
      }
    }
    for (const entry of checkpoints) {
      assert.ok(findSection(chapter.slug, entry.sectionId) !== null, entry.sectionId);
      assertText(entry.text);
      entry.options.flat().forEach(assertText);
      assert.equal(new Set(entry.options.map((option) => option[0])).size, entry.options.length, entry.text);
    }
  }
});

test("every section has practice", () => {
  const places = TOPICS.flatMap((topic) => topic.places.map((place) => place.join("/")));
  for (const chapter of CHAPTERS) {
    for (const section of chapter.sections) {
      assert.ok(places.includes(chapter.slug + "/" + section.id), chapter.slug + "/" + section.id);
    }
  }
  places.forEach((place) => assert.ok(findPage(place) !== null, place));
});

test("every question of the FAQ can be drawn", () => {
  for (const entry of QUESTIONS) {
    assert.ok(JSON.stringify(entry).length > 0);
    Object.values(entry).flat().filter((value) => typeof value === "string").forEach(assertText);
  }
});

test("the app loads nothing from other servers", () => {
  const listFiles = (folder) => readdirSync(new URL(folder, import.meta.url), { recursive: true }).map((name) => folder + name);
  const files = ["../index.html", ...listFiles("../js/"), ...listFiles("../css/")].filter((name) => /\.(js|css|html)$/.test(name));
  for (const file of files) {
    const text = readFileSync(new URL(file, import.meta.url), "utf8");
    assert.doesNotMatch(text, /(?:src|href)="https?:|url\(["']?https?:|import\s.*https?:|fetch\(|innerHTML|eval\(/, file);
  }
});
