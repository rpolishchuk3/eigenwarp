// The Practice pages: the list of topics, one topic, and the exam.

import { CHAPTERS, findChapter, findSection, PARTS } from "../chapters/index.js";
import { describeOtherCourses, getTrackName } from "../course-track.js";
import { convertFractionToNumber, parseFraction } from "../fraction.js";
import { renderFormula, renderTextWithMath } from "../math-text.js";
import { createProblem, findTopic, getTopicChapter, isTopicInTrack, pickExamTopics, TOPICS } from "../practice/topics.js";
import { createSandboxAddress } from "../sandbox/link.js";
import { addElement, addLink } from "./elements.js";

const EXAM_LENGTH = 6;

const page = document.getElementById("practice-page");

// The address of the page that is built now. The page is kept while the user
// looks at the sandbox, so the question is still there afterwards.
let shownAddress = null;

// How many questions were answered, and how many of them at the first try.
const score = { solved: 0, firstTry: 0 };

function addButton(parent, text, onClick, className = "") {
  const button = addElement(parent, "button", className, text);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

/**
 * Reads one number box. Returns null and marks the box if it is not a number.
 */
function readInput(input) {
  const fraction = parseFraction(input.value.replace("\u2212", "-"));
  input.classList.toggle("is-invalid", fraction === null);
  if (fraction === null) {
    return null;
  }
  return convertFractionToNumber(fraction);
}

function createInput(parent, label) {
  const input = addElement(parent, "input", "answer-input");
  input.type = "text";
  input.autocomplete = "off";
  input.maxLength = 12;
  input.setAttribute("aria-label", label);
  return input;
}

/**
 * Adds the boxes for a vector or matrix. Returns a function that reads them.
 */
function addMatrixInputs(parent, field) {
  const grid = addElement(parent, "div", "matrix");
  grid.style.gridTemplateColumns = "repeat(" + field.columns + ", var(--entry-width))";
  const rows = [];
  for (let row = 0; row < field.rows; row++) {
    const inputs = [];
    for (let column = 0; column < field.columns; column++) {
      inputs.push(createInput(grid, "Row " + (row + 1) + ", column " + (column + 1)));
    }
    rows.push(inputs);
  }

  return () => {
    const values = rows.map((inputs) => inputs.map(readInput));
    if (values.flat().includes(null)) {
      return null;
    }
    if (field.type === "vector") {
      return values.map((row) => row[0]);
    }
    return values;
  };
}

/**
 * Adds buttons of which one can be chosen. Returns a function that gives the
 * position of the chosen one.
 */
function addChoices(parent, field) {
  const group = addElement(parent, "div", "answer-choices");
  group.setAttribute("role", "group");
  let chosenIndex = null;
  const buttons = field.options.map((option, index) =>
    addButton(group, option, () => {
      chosenIndex = index;
      buttons.forEach((button, position) => button.setAttribute("aria-pressed", String(position === index)));
    })
  );
  buttons.forEach((button) => button.setAttribute("aria-pressed", "false"));
  return () => chosenIndex;
}

/**
 * Adds a list whose steps can be moved up and down. Returns a function that
 * gives the current order.
 */
function addOrderList(parent, field) {
  const list = addElement(parent, "ol", "order-list");
  const order = [...field.startOrder];

  function move(position, change) {
    const step = order[position];
    order[position] = order[position + change];
    order[position + change] = step;
    show();

    // Keep the focus on the moved step, so it can be moved again by keyboard.
    const buttons = list.children[position + change].querySelectorAll("button");
    let button = buttons[0];
    if (change === 1) {
      button = buttons[1];
    }
    if (button.disabled) {
      button = list.children[position + change].querySelector("button:enabled");
    }
    button.focus();
  }

  function show() {
    list.replaceChildren();
    order.forEach((step, position) => {
      const item = addElement(list, "li");
      addElement(item, "span", "", field.steps[step]);
      const upButton = addButton(item, "↑", () => move(position, -1));
      upButton.setAttribute("aria-label", "Move step " + (position + 1) + " up");
      upButton.disabled = position === 0;
      const downButton = addButton(item, "↓", () => move(position, 1));
      downButton.setAttribute("aria-label", "Move step " + (position + 1) + " down");
      downButton.disabled = position === order.length - 1;
    });
  }

  show();
  return () => [...order];
}

/**
 * Adds one answer field and returns a function that reads its value. The
 * value is null while the field is not filled in.
 */
function addField(parent, field) {
  const row = addElement(parent, "div", "answer-field");
  if (field.label !== "") {
    addElement(row, "span", "answer-label", field.label);
  }
  if (field.type === "choice") {
    return addChoices(row, field);
  }
  if (field.type === "order") {
    return addOrderList(row, field);
  }
  if (field.type === "number") {
    const input = createInput(row, "Answer");
    return () => readInput(input);
  }
  return addMatrixInputs(row, field);
}

/**
 * Adds the question and its answer fields. onSubmit runs when the user
 * presses Enter in a box. Returns a function that reads all answers, or gives
 * null while some are missing.
 */
function addQuestion(parent, problem, onSubmit) {
  for (const sentence of problem.prompt) {
    addElement(parent, "p", "problem-text", sentence);
  }
  if (problem.formula) {
    renderFormula(addElement(parent, "div", "formula-block"), problem.formula, true);
  }

  const answers = addElement(parent, "div", "answer-fields");
  const readers = problem.fields.map((field) => addField(answers, field));
  if (problem.fields.some((field) => field.type !== "choice" && field.type !== "order")) {
    addElement(parent, "p", "hint", "Whole numbers, decimals and fractions such as -3/2 all work.");
  }
  answers.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
      onSubmit();
    }
  });

  return () => {
    const values = readers.map((read) => read());
    if (values.includes(null)) {
      return null;
    }
    return values;
  };
}

function addSolution(parent, problem) {
  const box = addElement(parent, "div", "theorem");
  addElement(box, "h3", "", "Step by step");
  const list = addElement(box, "ol");
  for (const step of problem.steps) {
    addElement(list, "li", "", step);
  }
}

/**
 * Adds the links to the sandbox and to the chapter.
 */
function addProblemLinks(parent, problem) {
  if (problem.sandbox !== null) {
    addLink(parent, "button", "Visualize in Sandbox ↗", createSandboxAddress(problem.sandbox));
  }
  const { chapter, section } = findSection(problem.place[0], problem.place[1]);
  addLink(parent, "button", "Read: " + section.title, "#/chapters/" + chapter.slug + "/" + section.id);
}

/**
 * Shows one topic. Every press of "New question" makes a new problem.
 */
function buildTopicPage(topic) {
  page.replaceChildren();
  const column = addElement(page, "div", "practice-column");
  addLink(column, "outline-back", "← All topics", "#/practice");
  const chapter = getTopicChapter(topic);
  addElement(column, "p", "chapter-number", "Chapter " + (CHAPTERS.indexOf(chapter) + 1) + ". " + chapter.title);
  addElement(column, "h1", "", topic.title);
  const card = addElement(column, "section", "problem-card");
  const scoreText = addElement(column, "p", "hint");
  addTopicLinks(column, topic);

  function showScore() {
    if (score.solved > 0) {
      scoreText.textContent = "Solved since you opened the page: " + score.solved + ", at the first try: " + score.firstTry;
    }
  }

  function showNewProblem() {
    const problem = createProblem(topic);
    let hasTried = false;
    let isDone = false;
    card.replaceChildren();
    const readAnswers = addQuestion(card, problem, () => checkAnswers());
    const feedback = addElement(card, "p", "feedback");
    feedback.setAttribute("aria-live", "polite");
    const actions = addElement(card, "div", "card-actions");
    const extras = addElement(card, "div", "problem-extras");

    function showSolution() {
      solutionButton.disabled = true;
      hintButton.disabled = true;
      isDone = true;
      addSolution(extras, problem);
    }

    function checkAnswers() {
      const values = readAnswers();
      feedback.className = "feedback";
      if (values === null) {
        feedback.textContent = "Fill in every part with a number or a choice.";
        return;
      }
      if (problem.check(values)) {
        feedback.classList.add("is-correct");
        feedback.textContent = "✓ Correct.";
        if (!isDone) {
          score.solved = score.solved + 1;
          score.firstTry = score.firstTry + Number(!hasTried);
          showScore();
          showSolution();
        }
      } else {
        feedback.classList.add("is-wrong");
        feedback.textContent = "Not yet. Check your steps and try again.";
      }
      hasTried = true;
    }

    addButton(actions, "Check", checkAnswers, "primary-button");
    addButton(actions, "New question", showNewProblem);
    const hintButton = addButton(actions, "Show hint", () => {
      hintButton.disabled = true;
      const hint = addElement(extras, "p", "problem-hint");
      renderTextWithMath(hint, "Hint. " + problem.hint);
    });
    const solutionButton = addButton(actions, "Step-by-step solution", showSolution);
    addProblemLinks(actions, problem);
  }

  showNewProblem();
  showScore();
}

/**
 * Adds links to the topics before and after this one in the chosen course.
 */
function addTopicLinks(parent, topic) {
  const topics = TOPICS.filter((candidate) => candidate === topic || isTopicInTrack(candidate));
  const index = topics.indexOf(topic);
  const navigation = addElement(parent, "nav", "chapter-links");
  navigation.setAttribute("aria-label", "Other topics");
  if (index > 0) {
    addLink(navigation, "button", "← " + topics[index - 1].title, "#/practice/" + topics[index - 1].id);
  }
  if (index < topics.length - 1) {
    addLink(navigation, "button", topics[index + 1].title + " →", "#/practice/" + topics[index + 1].id);
  }
}

/**
 * Shows the exam. There is no feedback until all questions are handed in.
 */
function buildExamPage() {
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
      buildExamPage();
      window.scrollTo(0, 0);
    }, "primary-button");
    window.scrollTo(0, 0);
  }

  const handInButton = addButton(column, "Hand in", handIn, "primary-button hand-in-button");
}

function addTopicCard(parent, chapter) {
  const card = addElement(parent, "article", "chapter-card");
  card.id = "practice-" + chapter.slug;
  addElement(card, "p", "chapter-number", "Chapter " + (CHAPTERS.indexOf(chapter) + 1));
  addElement(card, "h2", "", chapter.title);

  const topics = TOPICS.filter((topic) => getTopicChapter(topic) === chapter);
  const topicsInTrack = topics.filter(isTopicInTrack);
  if (topicsInTrack.length === 0) {
    const courses = new Set(chapter.sections.flatMap((section) => section.courses));
    card.classList.add("is-outside-track");
    addElement(card, "p", "track-badge", describeOtherCourses([...courses].sort()));
    return;
  }
  const list = addElement(card, "ul", "topic-list");
  for (const topic of topicsInTrack) {
    addLink(addElement(list, "li"), "", topic.title, "#/practice/" + topic.id);
  }
}

/**
 * Shows all topics of the chosen course, and the button for the exam.
 */
function buildHub() {
  page.replaceChildren();
  const header = addElement(page, "header", "hub-header");
  addElement(header, "h1", "", "Practice");
  addElement(
    header,
    "p",
    "",
    "Every topic makes new questions with clean numbers, checks your answer, and shows the full solution."
  );
  addElement(header, "p", "hint", "Showing topics for: " + getTrackName());
  const actions = addElement(header, "div", "card-actions");
  addLink(actions, "button primary-button", "Start an exam simulation", "#/practice/exam");
  const firstTopic = TOPICS.find(isTopicInTrack);
  addLink(actions, "button", "Start with topic 1", "#/practice/" + firstTopic.id);

  for (const part of PARTS) {
    const partHeader = addElement(page, "div", "part-header");
    addElement(partHeader, "h2", "", part.title);
    addElement(partHeader, "p", "hint", part.note);
    const cards = addElement(page, "div", "chapter-cards");
    for (const chapter of CHAPTERS) {
      if (chapter.part === part.number) {
        addTopicCard(cards, chapter);
      }
    }
  }
}

/**
 * Forgets the current page, for example after the course choice changes.
 */
export function resetPracticePage() {
  shownAddress = null;
}

/**
 * Shows the page for the rest of the address. Unknown topics lead to the list.
 */
export function showPracticePage(names) {
  const address = names.join("/");
  if (address === shownAddress) {
    return;
  }
  shownAddress = address;

  const topic = findTopic(names[0]);
  if (names[0] === "exam") {
    buildExamPage();
  } else if (topic) {
    buildTopicPage(topic);
  } else {
    buildHub();
  }
}

/**
 * Returns the id of the element to scroll to, for links such as
 * #/practice/chapter/systems.
 */
export function getPracticeScrollTarget(names) {
  if (names[0] === "chapter" && findChapter(names[1])) {
    return "practice-" + findChapter(names[1]).slug;
  }
  return null;
}
