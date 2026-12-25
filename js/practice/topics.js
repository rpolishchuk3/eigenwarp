// All practice topics, in the order of the chapters.
//
// A topic is { id, title, places, generate }. places lists the chapter
// sections it belongs to, as [chapter, section]. generate returns a problem:
//
//   prompt     sentences of the question
//   formula    LaTeX on its own line, optional
//   fields     the answer boxes, see js/practice/format.js
//   check      function that receives one value per field and returns true or
//              false. It tests the math, so every correct answer counts.
//   solution   one correct value per field
//   mistakes   [{ values, text }] for common wrong answers, optional
//   hint, steps
//   sandbox    what to open in the sandbox, or null for problems outside 2D
//   place      the section to read about it

import { CHAPTERS, findSection } from "../chapters/index.js";
import { isInTrack } from "../course-track.js";
import { CHAPTER_1_TOPICS } from "./chapter-1.js";
import { CHAPTER_2_TOPICS } from "./chapter-2.js";
import { CHAPTER_3_TOPICS } from "./chapter-3.js";
import { CHAPTER_4_TOPICS } from "./chapter-4.js";
import { CHAPTER_5_TOPICS } from "./chapter-5.js";
import { CHAPTER_6_TOPICS } from "./chapter-6.js";
import { CHAPTER_7_TOPICS } from "./chapter-7.js";
import { PROOFS, STATEMENTS } from "./concepts.js";
import { choiceField } from "./format.js";
import { createUntil, pick, shuffle } from "./random.js";

const GENERATED_TOPICS = [
  ...CHAPTER_1_TOPICS,
  ...CHAPTER_2_TOPICS,
  ...CHAPTER_3_TOPICS,
  ...CHAPTER_4_TOPICS,
  ...CHAPTER_5_TOPICS,
  ...CHAPTER_6_TOPICS,
  ...CHAPTER_7_TOPICS,
];

function isPlaceInTrack(place) {
  return isInTrack(findSection(place[0], place[1]).section.courses);
}

/**
 * Returns a function that picks an entry of the chosen course, but never the
 * same one twice in a row when there is a choice.
 */
function createPicker(entries) {
  let lastEntry = null;
  return () => {
    let choices = entries.filter((entry) => isPlaceInTrack(entry.place));
    if (choices.length === 0) {
      choices = entries;
    }
    if (choices.length > 1) {
      choices = choices.filter((entry) => entry !== lastEntry);
    }
    lastEntry = pick(choices);
    return lastEntry;
  };
}

function createStatementTopic(chapter) {
  const entries = STATEMENTS.filter((entry) => entry.place[0] === chapter.slug);
  const pickEntry = createPicker(entries);
  return {
    id: "true-or-false-" + chapter.slug,
    title: "True or false: exam traps",
    places: entries.map((entry) => entry.place),
    generate: () => {
      const entry = pickEntry();
      const answer = Number(!entry.isTrue);
      let verdict = "This is false.";
      if (entry.isTrue) {
        verdict = "This is true.";
      }
      return {
        prompt: ["True or false?", entry.text],
        fields: [choiceField("", ["True", "False"])],
        solution: [answer],
        check: ([choice]) => choice === answer,
        hint: "Try the smallest matrices and vectors you can think of, such as the identity, a shear or a projection.",
        steps: [verdict, entry.why],
        sandbox: null,
        place: entry.place,
      };
    },
  };
}

function createProofTopic(chapter) {
  const entries = PROOFS.filter((entry) => entry.place[0] === chapter.slug);
  const pickEntry = createPicker(entries);
  return {
    id: "proof-" + chapter.slug,
    title: "Put a proof in order",
    places: entries.map((entry) => entry.place),
    generate: () => {
      const entry = pickEntry();
      const correctOrder = entry.steps.map((_step, index) => index);
      const startOrder = createUntil(
        () => shuffle(correctOrder),
        (order) => order.some((step, index) => step !== index)
      );
      return {
        prompt: ["Put the steps in an order that proves the claim.", "Claim. " + entry.claim],
        fields: [{ type: "order", label: "", steps: entry.steps, startOrder: startOrder }],
        solution: [correctOrder],
        check: ([order]) => order.every((step, index) => step === index),
        hint: "Start with the assumption. Every later step has to use something that is already there.",
        steps: entry.steps,
        sandbox: null,
        place: entry.place,
      };
    },
  };
}

function listTopics() {
  const topics = [];
  for (const chapter of CHAPTERS) {
    const generated = GENERATED_TOPICS.filter((topic) => topic.places[0][0] === chapter.slug);
    topics.push(...generated);
    topics.push(createStatementTopic(chapter));
    if (PROOFS.some((proof) => proof.place[0] === chapter.slug)) {
      topics.push(createProofTopic(chapter));
    }
  }
  return topics;
}

export const TOPICS = listTopics();

export function isTopicInTrack(topic) {
  return topic.places.some(isPlaceInTrack);
}

export function findTopic(id) {
  return TOPICS.find((topic) => topic.id === id);
}

/**
 * Returns the chapter that a topic belongs to.
 */
export function getTopicChapter(topic) {
  return findSection(topic.places[0][0], topic.places[0][1]).chapter;
}

/**
 * Creates a new problem and makes sure that it says where it belongs.
 */
export function createProblem(topic) {
  return { place: topic.places[0], ...topic.generate() };
}

/**
 * Chooses topics for an exam. It takes different chapters first, and repeats
 * a chapter only when the course has fewer chapters than questions.
 */
export function pickExamTopics(count) {
  const remaining = shuffle(TOPICS.filter(isTopicInTrack));
  const chosen = [];
  while (chosen.length < count && remaining.length > 0) {
    const usedChapters = countChapters(chosen);
    remaining.sort((first, second) => {
      const firstUses = usedChapters.get(getTopicChapter(first)) || 0;
      const secondUses = usedChapters.get(getTopicChapter(second)) || 0;
      return firstUses - secondUses;
    });
    chosen.push(remaining.shift());
  }
  return chosen.sort((first, second) => TOPICS.indexOf(first) - TOPICS.indexOf(second));
}

function countChapters(topics) {
  const counts = new Map();
  for (const topic of topics) {
    const chapter = getTopicChapter(topic);
    counts.set(chapter, (counts.get(chapter) || 0) + 1);
  }
  return counts;
}
