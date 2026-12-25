# Eigenwarp

See what a matrix does to space.

Eigenwarp is an interactive guide to linear algebra. It has seven chapters with labs and proofs, practice questions, and a sandbox where you can move matrices and vectors and see what happens. The topics follow the University of Alberta courses MATH 102, 125, 126, 127, 225 and 227.

It is a student project and not an official course resource.

## What works now

- **Chapters:** 7 chapters in two parts, with 36 sections of explanations, theorems, proofs, examples, common mistakes and questions
- **Labs:** 19 interactive labs inside the chapters, for example span and linear dependence, products of any small size, row reduction with exact fractions, inverses of matrices up to 3 × 3, the four subspaces, Gram-Schmidt, least squares, eigenvectors and the SVD
- **Pause and check:** 57 multiple choice questions, one after every section and three after every chapter. Every option explains why it is right or wrong, and each chapter counts the solved ones
- **Practice:** 64 topics that make new questions with clean numbers, check the answer and show the solution. Fractions and decimals with at least three places both count, and common mistakes get their own feedback. An exam simulation mixes six of them
- **Sandbox:** four modes for a map, a system, two composed matrices and a change of basis. Drag any arrow or move it with the arrow keys, type numbers or fractions, and read the live inspector. It has undo and redo, fits all arrows into view, and remembers the last visit
- **FAQ:** 22 common questions with short answers, and a search over the questions and all lessons
- **Course filter:** pick a course to see only its topics
- **Share:** copy the current objects as LaTeX, or copy a link that opens the same state
- **Zoom:** scroll or pinch from millionths of a unit to hundreds of millions, with a grid that adapts
- **Way back:** a lab, question or practice problem opens in the sandbox, and one link leads back to it
- **Themes:** light, dark, or the same as the system
- **Motion:** matrices glide to their new values, and the motion is off for people who ask their system for less

## Numbers and precision

- A number with up to ten digits is always shown exactly. Longer ones are rounded to five digits and marked with ≈. Fractions such as 2/3 stay fractions.
- Rank, eigenvalues and solutions do not use a fixed limit for "almost zero". Each decision compares the result with the rounding error of its own calculation. So a matrix with entries near 0.0001 gets the same answers as the same matrix times 10,000.
- The sandbox accepts sizes from 0.000000001 to 10,000, and explains every entry it cannot use.
- Row reduction uses exact fractions and never rounds.

## Known limits

- The graphs and the sandbox are two-dimensional. Three-dimensional topics such as planes and the cross product are explained in text.
- The number boxes accept decimals, fractions and powers of ten, but not roots or π.
- The app was tested in Chromium. Firefox, Safari and real phones still need a test by hand.
- The scan with axe reports one rule, `label-content-name-mismatch`, for buttons with formulas. Their spoken name is "x 3" where the page shows x₃. No test with a screen reader was done yet.
- The math was checked against SymPy and NumPy, but no instructor has reviewed the lessons yet.
- Solved questions and settings stay in one browser. There are no accounts.

## Run it locally

The code uses JavaScript modules, which browsers only load from a web server. From the project folder, run:

```
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser.

## Tests

The tests need Node.js 22 or newer and no packages:

```
npm test
```

They cover the math, number input, all practice topics, chapter texts, links and undo. The math is compared with answers from SymPy and NumPy in `tests/reference/`. To create those answers again, run `python3 tests/reference/create-reference.py`.

## Project structure

```
index.html                        the pages: chapters, chapter, practice, sandbox, FAQ, references
css/style.css                     all styles and colours
js/main.js                        starts the app and shows the right page
js/router.js                      turns the address into a page
js/course-track.js, course-menu.js  the course filter and its menu
js/menu.js, segments.js           the dropdown menus and rows of buttons
js/handle-buttons.js              moving arrows with the keyboard
js/label-places.js                keeps labels on a graph apart
js/spoken-math.js                 names of formulas for screen readers
js/lesson-links.js                the pages that can open the sandbox
js/theme.js, theme-menu.js        the light and dark themes

js/chapters/                      the text of every chapter, as plain data
js/labs/                          the interactive labs inside the chapters
js/pages/                         builds the pages except the sandbox

js/chapters/checkpoints*.js       the Pause and Check questions, and which ones are solved
js/faq/questions.js               the questions and answers of the FAQ

js/practice/topics.js             the list of practice topics, and what a problem looks like
js/practice/chapter-1.js to -7.js the problem generators, one file per chapter
js/practice/answers.js            compares typed answers with the solution
js/practice/concepts.js           true or false questions and proofs to put in order

js/math/                          all calculations, without any page or canvas code
js/math/precision.js              when a difference is only rounding error
js/math/number-input.js           reads typed numbers

js/sandbox/state.js               everything the sandbox remembers
js/sandbox/workbench.js           the modes, buttons and presets
js/sandbox/objects.js, editors.js the matrices and vectors that can be typed
js/sandbox/inspector.js           the live properties and calculations
js/sandbox/scene.js               what each mode draws
js/sandbox/handles.js, pointer.js which arrows can be dragged, and dragging and zooming
js/sandbox/link.js                sharing the sandbox state in the address
js/sandbox/history.js, fit.js     undo and redo, and fitting the arrows into view
js/sandbox/ (other files)         labels, layers, animation and descriptions

js/view.js, grid.js, clipping.js  coordinates, grid lines, and cutting at the edge
js/drawing.js, overlays.js        the grids and the optional layers
js/motion.js                      the short animations
js/shapes.js, colors.js           arrows and text, and the colours from the stylesheet
js/math-text.js                   LaTeX rendering
js/number-format.js               shows numbers, and says when they are rounded

tests/                            the automated tests

vendor/                           KaTeX and the fonts, copied in unchanged
```

## Built with

Plain JavaScript and the HTML Canvas API, with [KaTeX](https://katex.org/) 0.19.1 for math notation. The text font is Inter and the matrix numbers use JetBrains Mono. There is no build step. `package.json` only holds the command for the tests.

## Security

The site is only static files. It has no server, no accounts and no API keys, and it sends no data anywhere. See [SECURITY.md](SECURITY.md) to report a problem.

## License

MIT. See [LICENSE](LICENSE). The libraries and fonts in `vendor/` keep their own licenses, which are included there.
