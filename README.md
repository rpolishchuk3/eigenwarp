# Eigenwarp

See what a matrix does to space.

Eigenwarp is an interactive guide to linear algebra. It has seven chapters with labs and proofs, practice questions, and a sandbox where you can move matrices and vectors and see what happens. The topics follow the University of Alberta courses MATH 102, 125, 126, 127, 225 and 227.

It is a student project and not an official course resource.

## What works now

- **Chapters:** 7 chapters in two parts, with 33 sections of explanations, theorems, proofs, examples, common mistakes and questions
- **Labs:** 15 interactive labs inside the chapters, for example row reduction with exact fractions, the four subspaces, Gram-Schmidt, least squares, eigenvectors and the SVD
- **Pause and check:** 54 multiple choice questions, one after every section and three after every chapter. Every option explains why it is right or wrong, and each chapter counts the solved ones
- **Practice:** 59 topics that make new questions with clean numbers, check the answer and show the solution. An exam simulation mixes six of them
- **Sandbox:** four modes for a map, a system, two composed matrices and a change of basis. Drag any arrow, type numbers or fractions, and read the live inspector
- **FAQ:** 22 common questions with short answers, a search, and links that open the idea in the sandbox
- **Course filter:** pick a course to see only its topics
- **Share:** copy the current objects as LaTeX, or copy a link that opens the same state
- **Zoom:** scroll or pinch from millionths of a unit to hundreds of millions, with a grid that adapts
- **Themes:** light, dark, or the same as the system
- **Motion:** matrices glide to their new values, and the motion is off for people who ask their system for less

The graphs are two-dimensional. Three-dimensional topics such as planes and the cross product are explained in text.

## Run it locally

The code uses JavaScript modules, which browsers only load from a web server. From the project folder, run:

```
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser.

## Project structure

```
index.html                        the pages: chapters, chapter, practice, sandbox, FAQ, references
css/style.css                     all styles and colours
js/main.js                        starts the app and shows the right page
js/router.js                      turns the address into a page
js/course-track.js                the course filter
js/menu.js                        the dropdown menus
js/theme.js, theme-menu.js        the light and dark themes

js/chapters/                      the text of every chapter, as plain data
js/labs/                          the interactive labs inside the chapters
js/pages/                         builds the pages except the sandbox

js/chapters/checkpoints*.js       the Pause and Check questions, and which ones are solved
js/faq/questions.js               the questions and answers of the FAQ

js/practice/topics.js             the list of practice topics, and what a problem looks like
js/practice/chapter-1.js to -7.js the problem generators, one file per chapter
js/practice/concepts.js           true or false questions and proofs to put in order

js/math/                          all calculations, without any page or canvas code

js/sandbox/state.js               everything the sandbox remembers
js/sandbox/workbench.js           the modes, buttons and presets
js/sandbox/objects.js, editors.js the matrices and vectors that can be typed
js/sandbox/inspector.js           the live properties and calculations
js/sandbox/scene.js               what each mode draws
js/sandbox/handles.js, pointer.js which arrows can be dragged, and dragging and zooming
js/sandbox/link.js                sharing the sandbox state in the address
js/sandbox/ (other files)         labels, layers, animation and descriptions

js/view.js, grid.js, clipping.js  coordinates, grid lines, and cutting at the edge
js/drawing.js, overlays.js        the grids and the optional layers
js/motion.js                      the short animations
js/shapes.js, colors.js           arrows and text, and the colours from the stylesheet
js/math-text.js                   LaTeX rendering and number formatting

vendor/                           KaTeX and the fonts, copied in unchanged
```

## Built with

Plain JavaScript and the HTML Canvas API, with [KaTeX](https://katex.org/) 0.19.1 for math notation. The text font is Inter and the matrix numbers use JetBrains Mono. There is no build step.

## Security

The site is only static files. It has no server, no accounts and no API keys, and it sends no data anywhere. See [SECURITY.md](SECURITY.md) to report a problem.

## License

MIT. See [LICENSE](LICENSE). The libraries and fonts in `vendor/` keep their own licenses, which are included there.
