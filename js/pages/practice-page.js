// The Practice pages: the list of topics and one topic at a time.

import { CHAPTERS, findChapter, PARTS } from "../chapters/index.js";
import { createCourseMenu } from "../course-menu.js";
import { describeOtherCourses } from "../course-track.js";
import { renderTextWithMath } from "../math-text.js";
import { describeWrongAnswer, isAnswerCorrect } from "../practice/answers.js";
import { createProblem, findTopic, getTopicChapter, isTopicInTrack, TOPICS } from "../practice/topics.js";
import { addButton, addElement, addLink } from "./elements.js";
import { buildExamPage } from "./exam-page.js";
import { addProblemLinks, addQuestion, addSolution } from "./problem.js";

const page = document.getElementById("practice-page");

// The address of the page that is built now. The page is kept while the user
// looks at the sandbox, so the question is still there afterwards.
let shownAddress = null;

// How many questions were answered, and how many of them at the first try.
const score = { solved: 0, firstTry: 0 };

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
      const answer = readAnswers();
      feedback.className = "feedback";
      if (answer.problem) {
        // This is not a wrong answer, so it does not count as a try.
        // The sentence can repeat the typed text, so never read it as LaTeX.
        feedback.textContent = answer.problem;
        return;
      }
      if (isAnswerCorrect(problem, answer)) {
        feedback.classList.add("is-correct");
        renderTextWithMath(feedback, "✓ Correct.");
        if (!isDone) {
          score.solved = score.solved + 1;
          score.firstTry = score.firstTry + Number(!hasTried);
          showScore();
          showSolution();
        }
      } else {
        feedback.classList.add("is-wrong");
        renderTextWithMath(feedback, describeWrongAnswer(problem, answer));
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
    addProblemLinks(actions, problem, topic.id);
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
  const filter = addElement(header, "div", "course-filter");
  addElement(filter, "span", "", "Showing topics for");
  createCourseMenu(addElement(filter, "div"));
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
    buildExamPage(page);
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
