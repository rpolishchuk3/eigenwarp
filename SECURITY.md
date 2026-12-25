# Security

## Reporting a problem

Please do not open a public issue for a security problem. Open the **Security** tab of this repository and choose **Report a vulnerability**. Only the maintainer can see the report.

Describe what happens, how to repeat it, and which browser you used. This is a student project, so an answer can take a few days.

Only the latest version on the `main` branch gets fixes.

## What the site does

- It is only static files. There is no server, account, API key or tracking.
- It reads a matrix and a few settings from the page address. Every number is checked and limited before it is used.
- It never puts text from the address or from an input box into the page as HTML or LaTeX.
- It stores only the chosen course, the theme, the solved Pause and Check questions and the last sandbox address, in the browser of the visitor.
- A Content Security Policy in `index.html` blocks scripts from other sites and all network requests from scripts.

## Libraries

KaTeX and the fonts are copied into `vendor/`. No package manager watches them, so new KaTeX releases must be checked by hand.
