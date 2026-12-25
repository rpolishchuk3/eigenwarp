// Every practice question, its solution and the checking of typed answers.

import assert from "node:assert/strict";
import { test } from "node:test";
import { readNumber } from "../js/math/number-input.js";
import { describeWrongAnswer, isAnswerCorrect, undoRounding } from "../js/practice/answers.js";
import { createProblem, pickExamTopics, TOPICS } from "../js/practice/topics.js";
import { withSeed } from "./helpers.js";
import { assertFormula, assertText } from "./latex.js";

const ROUNDS = 150;

// Any multiple of a vector is correct here, or there are many solutions. So a
// changed number can still be a correct answer.
const TOPICS_WITH_MANY_ANSWERS = [
  "general-solution",
  "null-space",
  "orthogonal-complement",
  "gram-schmidt-two",
  "gram-schmidt-three",
  "eigenvectors",
  "diagonalization",
];

/**
 * Runs a check on many questions of every topic.
 */
function forEachProblem(check) {
  TOPICS.forEach((topic, index) => {
    withSeed(1000 + index, () => {
      for (let round = 0; round < ROUNDS; round++) {
        check(createProblem(topic), topic);
      }
    });
  });
}

function hasOnlyNumbers(problem) {
  return problem.fields.every((field) => field.type !== "choice" && field.type !== "order");
}

/**
 * Applies a function to every number in an answer.
 */
function mapNumbers(answer, change) {
  if (Array.isArray(answer)) {
    return answer.map((entry) => mapNumbers(entry, change));
  }
  return change(answer);
}

/**
 * Turns numbers into an answer as if someone had typed them.
 */
function typeAnswer(solution, createText) {
  const texts = mapNumbers(solution, createText);
  return {
    values: mapNumbers(texts, (text) => readNumber(text).value),
    exactValues: mapNumbers(texts, (text) => undoRounding(readNumber(text).value, text)),
  };
}

function assertShape(field, value, message) {
  if (field.type === "number") {
    assert.equal(typeof value, "number", message);
  } else if (field.type === "vector") {
    assert.equal(value.length, field.rows, message);
  } else if (field.type === "matrix") {
    assert.equal(value.length, field.rows, message);
    assert.ok(value.every((row) => row.length === field.columns), message);
  } else if (field.type === "choice") {
    assert.ok(value in field.options, message);
  }
}

test("every solution is accepted and has the right shape", () => {
  forEachProblem((problem, topic) => {
    assert.equal(problem.check(problem.solution), true, topic.id + ": " + problem.prompt);
    assert.equal(problem.solution.length, problem.fields.length, topic.id);
    problem.fields.forEach((field, index) => assertShape(field, problem.solution[index], topic.id));
  });
});

test("every formula can be drawn and no value is missing", () => {
  forEachProblem((problem) => {
    [...problem.prompt, ...problem.steps, problem.hint].forEach(assertText);
    problem.fields.forEach((field) => {
      assertText(field.label);
      (field.options || []).forEach(assertText);
    });
    if (problem.formula) {
      assertFormula(problem.formula);
    }
  });
});

test("answers stay small, and rounded decimals can be told apart", () => {
  forEachProblem((problem, topic) => {
    if (!hasOnlyNumbers(problem)) {
      return;
    }
    for (const number of problem.solution.flat(3)) {
      assert.ok(Math.abs(number) <= 300, topic.id + " has the answer " + number);
      const bottoms = Array.from({ length: 25 }, (_entry, index) => index + 1);
      const isSimple = bottoms.some((bottom) => Math.abs(number * bottom - Math.round(number * bottom)) < 1e-9);
      assert.ok(isSimple, topic.id + " has the answer " + number);
    }
  });
});

test("fractions and decimals with three or more places are accepted", () => {
  forEachProblem((problem, topic) => {
    if (!hasOnlyNumbers(problem)) {
      return;
    }
    for (const places of [3, 4, 6]) {
      const answer = typeAnswer(problem.solution, (number) => number.toFixed(places));
      assert.ok(isAnswerCorrect(problem, answer), topic.id + " with " + places + " decimals: " + JSON.stringify(problem.solution));
    }
  });
});

test("wrong answers are not accepted", () => {
  forEachProblem((problem, topic) => {
    if (!hasOnlyNumbers(problem) || TOPICS_WITH_MANY_ANSWERS.includes(topic.id)) {
      return;
    }
    // Change only the first number. Being off by 0.01 is not rounding.
    for (const change of [1, 0.01]) {
      let isFirst = true;
      const answer = typeAnswer(problem.solution, (number) => {
        let result = number;
        if (isFirst) {
          result = number + change;
        }
        isFirst = false;
        return String(Number(result.toPrecision(12)));
      });
      assert.ok(!isAnswerCorrect(problem, answer), topic.id + " accepts " + JSON.stringify(answer.values));
    }
  });
});

test("the texts for common mistakes belong to answers that are wrong", () => {
  let mistakeCount = 0;
  forEachProblem((problem, topic) => {
    for (const mistake of problem.mistakes || []) {
      assertText(mistake.text);
      problem.fields.forEach((field, index) => assertShape(field, mistake.values[index], topic.id));
      const answer = { values: mistake.values, exactValues: mistake.values };
      if (!isAnswerCorrect(problem, answer)) {
        mistakeCount = mistakeCount + 1;
        assert.notEqual(describeWrongAnswer(problem, answer), "Not yet. Check your steps and try again.", topic.id);
      }
    }
  });
  assert.ok(mistakeCount > 1000);
});

test("zero vectors and unrelated vectors are never accepted", () => {
  forEachProblem((problem, topic) => {
    if (["null-space", "eigenvectors", "orthogonal-complement", "gram-schmidt-two", "gram-schmidt-three"].includes(topic.id)) {
      const zeros = mapNumbers(problem.solution, () => 0);
      assert.equal(problem.check(zeros), false, topic.id);
      const unrelated = mapNumbers(problem.solution, () => 0.123 + Math.random());
      assert.equal(problem.check(unrelated), false, topic.id);
    }
  });
});

test("rounding rules for a typed answer of 2/3", () => {
  const problem = { fields: [{ type: "number" }], solution: [2 / 3], check: ([value]) => Math.abs(value - 2 / 3) < 0.000001 };
  const isAccepted = (text) => isAnswerCorrect(problem, typeAnswer([0], () => text));
  for (const text of ["2/3", "4/6", "0.667", "0.6667", "0.66666667", ".667"]) {
    assert.ok(isAccepted(text), text);
  }
  for (const text of ["0.67", "0.7", "0.666", "0.6666", "0.668", "-0.667", "66.7"]) {
    assert.ok(!isAccepted(text), text);
  }
  assert.match(describeWrongAnswer(problem, typeAnswer([0], () => "0.67")), /Very close/);
  assert.match(describeWrongAnswer(problem, typeAnswer([0], () => "5")), /^Not yet/);
});

test("an exam has different topics from as many chapters as possible", () => {
  withSeed(5, () => {
    for (let round = 0; round < 50; round++) {
      const topics = pickExamTopics(7);
      assert.equal(new Set(topics.map((topic) => topic.id)).size, 7);
      assert.equal(new Set(topics.map((topic) => topic.places[0][0])).size, 7);
    }
  });
});

test("the ids of the topics are unique", () => {
  assert.equal(new Set(TOPICS.map((topic) => topic.id)).size, TOPICS.length);
});
