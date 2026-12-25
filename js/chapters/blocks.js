// The building blocks of a chapter. Text between $ signs is LaTeX.
// Chapters use String.raw, so that LaTeX needs only one backslash.
//
// A section is { id, title, courses, uses, blocks }. The optional list uses
// has the sections it builds on, such as "systems/row-reduction".

/** One paragraph. */
export function paragraph(text) {
  return { type: "paragraph", text: text };
}

/** A formula on its own line. */
export function formula(latex) {
  return { type: "formula", latex: latex };
}

/** A definition or theorem. The proof steps are optional. */
export function theorem(title, statement, proof = []) {
  return { type: "theorem", title: title, statement: statement, proof: proof };
}

/** A worked example, one step per line. */
export function example(title, steps) {
  return { type: "example", title: title, steps: steps };
}

/** Something students often get wrong. */
export function mistake(text) {
  return { type: "mistake", text: text };
}

/** A question whose answer the reader can open. */
export function question(text, answer) {
  return { type: "question", text: text, answer: answer };
}

/** An interactive lab from js/labs/index.js. */
export function lab(name) {
  return { type: "lab", name: name };
}

/**
 * A multiple choice question at the end of a section.
 *
 * options is a list of [text, reason]. The first one is correct. hasLab adds
 * a link to the lab of the section. isSynthesis moves the question to the end
 * of the chapter.
 */
export function checkpoint(sectionId, text, options, { hasLab = false, isSynthesis = false } = {}) {
  return { sectionId: sectionId, text: text, options: options, hasLab: hasLab, isSynthesis: isSynthesis };
}
