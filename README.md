# Eigenwarp

See what a matrix does to space.

Eigenwarp is an interactive graph for people learning linear algebra. Move the basis vectors and watch the matrix, the grid and the explanation change together.

**Status:** early development.

## What works now

- Drag the tips of î and ĵ, or type numbers, to change the matrix
- Start from a preset: rotation, shear, reflection, scaling, stretch or projection
- Rotate space with a slider
- Play or scrub the change from the identity matrix to the current matrix
- See the determinant as the area of the transformed unit square
- Read a plain explanation of what the current matrix does
- Watch the determinant formula update as you drag
- Copy the current matrix as LaTeX
- Drag the background to move the graph, and scroll to zoom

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
js/matrix.js                matrix math
js/view.js                  conversion between math coordinates and pixels
js/drawing.js               drawing the grids, axes and arrows
js/explanation.js           sentences that describe a matrix
js/math-text.js             LaTeX rendering and number formatting
js/determinant-formula.js   the live determinant formula
js/interpolation.js         matrices between the identity and A, for the animation
js/presets.js               ready-made matrices for the preset buttons
js/main.js                  state, mouse and panel controls
vendor/                     KaTeX and the fonts, copied in unchanged
```

## Built with

Plain JavaScript and the HTML Canvas API, with [KaTeX](https://katex.org/) 0.19.1 for math notation. The text font is Inter and the matrix numbers use JetBrains Mono. There is no build step.

## License

MIT. See [LICENSE](LICENSE). The libraries and fonts in `vendor/` keep their own licenses, which are included there.
