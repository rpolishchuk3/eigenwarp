# Eigenwarp

See what a matrix does to space.

Eigenwarp is an interactive guide to linear algebra. It has five chapters with labs and proofs, and a sandbox where you can move a matrix and see what it does. The topics follow the University of Alberta courses MATH 102, 125, 126, 127, 225 and 227.

It is a student project and not an official course resource.

## What works now

- **Chapters:** 29 sections with explanations, theorems, proofs, examples, common mistakes and questions
- **Labs:** 12 interactive labs inside the chapters, for example row reduction with exact fractions, the four subspaces, Gram-Schmidt, least squares, change of basis and the SVD
- **Course filter:** pick a course to highlight its topics
- **Sandbox:** drag, type, rotate or load a matrix, watch the change from the identity, and inspect its determinant, subspaces, eigenvalues and properties
- **Sandbox guide:** 11 short lessons with challenges that check themselves
- **Share:** copy a matrix as LaTeX, or copy a link that opens the same state
- **Zoom:** scroll or pinch from millionths of a unit to hundreds of millions, with a grid that adapts
- **Themes:** light, dark, or the same as the system

The graphs are two-dimensional. Three-dimensional topics such as planes and the cross product are explained in text.

## Run it locally

The code uses JavaScript modules, which browsers only load from a web server. From the project folder, run:

```
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser.

## Project structure

```
index.html                      the four pages: chapters, chapter, sandbox, references
css/style.css                   all styles and colours
js/main.js                      starts the app and shows the right page
js/router.js                    turns the address into a page
js/course-track.js              the course filter
js/theme.js                     the light and dark themes

js/chapters/                    the text of every chapter, as plain data
js/labs/                        the interactive labs inside the chapters
js/pages/                       builds the chapter list, chapters and references

js/matrix.js                    matrix math
js/vector.js                    vector math
js/eigen.js                     eigenvalues and eigenvectors
js/svd.js                       symmetric eigenvectors and the SVD
js/subspaces.js                 rank, column space and null space
js/fraction.js                  exact fractions
js/row-reduction.js             Gauss-Jordan elimination with every step
js/interpolation.js             matrices between the identity and A

js/view.js, shapes.js           coordinates, lines, arrows and text
js/grid.js, clipping.js         which grid lines to draw, and cutting them at the edge
js/drawing.js, overlays.js      the whole graph and its optional layers
js/colors.js                    reads the graph colours from the stylesheet
js/math-text.js                 LaTeX rendering and number formatting

js/state.js                     everything the sandbox remembers
js/guide.js, lessons.js         the short lessons in the sandbox
js/inspector.js, presets.js     the Inspector tab and the preset bank
js/link.js                      sharing the sandbox state in the address
js/ (other files)               sandbox controls, labels, animation and dragging

vendor/                         KaTeX and the fonts, copied in unchanged
```

## Built with

Plain JavaScript and the HTML Canvas API, with [KaTeX](https://katex.org/) 0.19.1 for math notation. The text font is Inter and the matrix numbers use JetBrains Mono. There is no build step.

## Security

The site is only static files. It has no server, no accounts and no API keys, and it sends no data anywhere. See [SECURITY.md](SECURITY.md) to report a problem.

## License

MIT. See [LICENSE](LICENSE). The libraries and fonts in `vendor/` keep their own licenses, which are included there.
