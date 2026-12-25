// Names of pages that can open the sandbox, so that it can lead back to them.
//
// A lesson has the name "determinants/signed-area", which is a chapter and a
// section. A practice topic has the name "practice/inverse".

import { findSection } from "./chapters/index.js";

/**
 * Returns { address, title } for a name, or null when there is no such page.
 */
export function findPage(name) {
  const [first, second] = name.split("/");
  if (first === "practice" && /^[a-z0-9-]+$/.test(second || "")) {
    return { address: "#/practice/" + second, title: "the practice question" };
  }
  if (first === "faq") {
    return { address: "#/faq", title: "the FAQ" };
  }
  const place = findSection(first, second);
  if (place === null) {
    return null;
  }
  return { address: "#/chapters/" + place.chapter.slug + "/" + place.section.id, title: place.section.title };
}
