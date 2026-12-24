// The exam simulation: six questions, handed in together.

import { getTrackName } from "../course-track.js";
import { createProblem, pickExamTopics } from "../practice/topics.js";
import { addButton, addElement, addLink } from "./elements.js";
import { addProblemLinks, addQuestion, addSolution } from "./problem.js";

const EXAM_LENGTH = 6;

/**
 * Shows the exam. There is no feedback until all questions are handed in.
 */
export function buildExamPage(page) {
  const questions = pickExamTopics(EXAM_LENGTH).map((topic) => ({ topic: topic, problem: createProblem(topic) }));
  const startTime = Date.now();

  page.replaceChildren();
  const column = addElement(page, "div", "practice-column");
  addLink(column, "outline-back", "← All topics", "#/practice");
  addElement(column, "h1", "", "Exam simulation");
  const summary = addElement(column, "div", "exam-summary");
  addElement(
    summary,
    "p",
    "",
    questions.length + " questions for " + getTrackName() + ". You see the results after you hand it in. Empty questions count as wrong."
  );

  for (const [index, question] of questions.entries()) {
    question.card = addElement(column, "section", "problem-card");
    addElement(question.card, "h2", "", "Question " + (index + 1));
    question.readAnswers = addQuestion(question.card, question.problem, () => {});
  }

  function handIn() {
    let correctCount = 0;
    questions.forEach((question) => {
      const values = question.readAnswers();
      const isCorrect = values !== null && question.problem.check(values);
      correctCount = correctCount + Number(isCorrect);

      let resultClass = "is-wrong";
      let resultText = "✕ Not correct";
      if (isCorrect) {
        resultClass = "is-correct";
        resultText = "✓ Correct";
      } else if (values === null) {
        resultText = "✕ Not finished";
      }
      addElement(question.card, "p", "feedback " + resultClass, resultText);
      for (const control of question.card.querySelectorAll("input, button")) {
        control.disabled = true;
      }
      addSolution(question.card, question.problem);
      addProblemLinks(addElement(question.card, "div", "card-actions"), question.problem);
      question.isCorrect = isCorrect;
    });
    handInButton.remove();
    showSummary(correctCount);
  }

  function showSummary(correctCount) {
    const minutes = Math.max(1, Math.round((Date.now() - startTime) / 60000));
    summary.replaceChildren();
    addElement(summary, "p", "exam-score", correctCount + " of " + questions.length);
    addElement(summary, "p", "hint", "Course: " + getTrackName() + ". Time: about " + minutes + " min.");

    const missed = questions.filter((question) => !question.isCorrect);
    if (missed.length > 0) {
      addElement(summary, "p", "", "Practice these topics next:");
      const list = addElement(summary, "ul");
      for (const question of missed) {
        addLink(addElement(list, "li"), "", question.topic.title, "#/practice/" + question.topic.id);
      }
    }
    addButton(addElement(summary, "div", "card-actions"), "New exam", () => {
      buildExamPage(page);
      window.scrollTo(0, 0);
    }, "primary-button");
    window.scrollTo(0, 0);
  }

  const handInButton = addButton(column, "Hand in", handIn, "primary-button hand-in-button");
}
