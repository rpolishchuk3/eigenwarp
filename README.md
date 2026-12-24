# Eigenwarp

See what a matrix does to space.

Eigenwarp is an interactive graph for people learning linear algebra. Move the basis vectors and watch the matrix, the grid and the explanation change together.

**Status:** early development.

## What works now

- **Move the matrix:** drag the tips of î and ĵ, type numbers, rotate with a slider or load a preset
- **Watch it happen:** play or scrub the change from the identity matrix to the current matrix
- **Guide:** 11 short lessons, each with two example matrices, a short proof, and a challenge that checks itself
- **Inspector:** a plain explanation, the determinant, a test vector, rank and subspaces, eigenvalues and common properties
- **Layers:** the moved grid, determinant area, test vector, unit circle, eigenvector lines, column space and null space
- **Share:** copy the matrix as LaTeX, or copy a link that opens the same state

## Run it locally

The code uses JavaScript modules, which browsers only load from a web server. From the project folder, run:

```
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser.

## Project structure

```
index.html                  page layout
css/style.css               page styling
js/main.js                  starts the app and redraws the page
js/state.js                 everything the app remembers
js/render-loop.js           asks for at most one redraw per screen refresh

js/matrix.js                matrix math
js/eigen.js                 eigenvalues and eigenvectors
js/subspaces.js             rank, row reduction, column space and null space
js/interpolation.js         matrices between the identity and A

js/view.js                  conversion between math coordinates and pixels
js/colors.js                reads the graph colours from the stylesheet
js/shapes.js                lines, arrows and text
js/overlays.js              optional layers on the graph
js/drawing.js               one full frame of the graph
js/labels.js                KaTeX labels on the graph

js/pointer.js               dragging and zooming
js/playback.js              the animation and its controls
js/matrix-editor.js         the matrix boxes and copy buttons
js/layers.js                the layer checkboxes
js/link.js                  sharing the state in the page address
js/tabs.js                  the Guide and Inspector tabs

js/lessons.js               the content of every lesson
js/guide.js                 the Guide tab
js/inspector.js             the Inspector tab
js/explanation.js           sentences that describe a matrix
js/determinant-formula.js   the live determinant formula
js/math-text.js             LaTeX rendering and number formatting
js/presets.js               matrices for the preset buttons

vendor/                     KaTeX and the fonts, copied in unchanged
```

## Built with

Plain JavaScript and the HTML Canvas API, with [KaTeX](https://katex.org/) 0.19.1 for math notation. The text font is Inter and the matrix numbers use JetBrains Mono. There is no build step.

## License

MIT. See [LICENSE](LICENSE). The libraries and fonts in `vendor/` keep their own licenses, which are included there.
