// Shows the page that belongs to the address.
//
//   #/chapters                    list of chapters
//   #/chapters/systems            one chapter
//   #/chapters/systems/two-views  one chapter, scrolled to a section
//   #/practice                    list of practice topics
//   #/practice/null-space         one topic
//   #/sandbox?mode=map&a=2&b=1    sandbox with a saved state
//   #/faq                         questions and answers
//   #/references                  sources
//
// The part after # never reaches the server, so this works on GitHub Pages.

/**
 * Splits the address into a list of names and the saved parameters.
 */
export function readRoute() {
  const hash = location.hash.slice(1);

  // Links from the first version look like #a=2&b=1 and mean the sandbox.
  if (hash !== "" && !hash.startsWith("/")) {
    return { names: ["sandbox"], parameters: new URLSearchParams(hash) };
  }

  const [path, query = ""] = hash.split("?");
  const names = path.split("/").filter((name) => name !== "");
  if (names.length === 0) {
    names.push("chapters");
  }
  return { names: names, parameters: new URLSearchParams(query) };
}

/**
 * Calls showRoute now and every time the address changes.
 */
export function startRouter(showRoute) {
  window.addEventListener("hashchange", () => showRoute(readRoute()));
  showRoute(readRoute());
}
