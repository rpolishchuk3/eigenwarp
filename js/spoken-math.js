// Turns LaTeX into words, for buttons and labels that hold only a formula.
// Screen readers do not read formulas inside a button on their own.

// Commands that become words. The order matters, because some names start
// with a shorter one.
const WORDS = [
  [/\\imath/g, "i"],
  [/\\jmath/g, "j"],
  [/\\(?:mathbf|mathcal|mathbb|mathrm|text|operatorname)\{([^{}]*)\}/g, " $1 "],
  [/\\hat\{([^{}]*)\}/g, "$1 hat"],
  [/\\overline\{([^{}]*)\}/g, "conjugate of $1"],
  [/\\sqrt\{([^{}]*)\}/g, "root of $1"],
  [/\\d?t?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1 over $2"],
  [/\^\{-1\}/g, " inverse "],
  [/\^\{?T\}?/g, " transpose "],
  [/\^\{?\*\}?/g, " star "],
  [/\^\{?2\}?/g, " squared "],
  [/\^\{?3\}?/g, " cubed "],
  [/\^\{([^{}]*)\}/g, " to the power $1"],
  [/\^(\w)/g, " to the power $1"],
  [/_\{([^{}]*)\}/g, " $1"],
  [/_(\w)/g, " $1"],
  [/\\neq/g, " is not equal to "],
  [/\\leq/g, " at most "],
  [/\\geq/g, " at least "],
  [/\\approx/g, " about "],
  [/\\pm/g, " plus or minus "],
  [/\\cdot|\\times/g, " times "],
  [/\\oplus/g, " direct sum "],
  [/\\cap/g, " intersection "],
  [/\\(?:left|right|,|;|!|quad|qquad)/g, " "],
  [/\\([a-zA-Z]+)/g, " $1 "],
  [/\\/g, " "],
  [/=/g, " equals "],
  [/-/g, " minus "],
  [/\+/g, " plus "],
  [/>/g, " is greater than "],
  [/</g, " is less than "],
  [/[{}&]/g, " "],
];

/**
 * Reads a matrix row by row.
 */
function speakMatrices(latex) {
  return latex.replace(/\\begin\{([bpv]?matrix|array)\}(?:\{[^}]*\})?(.*?)\\end\{\1\}/gs, (_match, _name, content) => {
    const rows = content.split("\\\\").map((row, index) => {
      return "row " + (index + 1) + ": " + row.split("&").map(speakFormula).join(", ");
    });
    return " matrix with " + rows.join("; ") + " ";
  });
}

/**
 * Returns one formula in words.
 */
function speakFormula(latex) {
  let text = speakMatrices(latex);
  // A fraction can contain a root or a power, so replace from the inside out.
  for (const [pattern, words] of [...WORDS, ...WORDS]) {
    text = text.replace(pattern, words);
  }
  return text.replace(/\s+/g, " ").replace(/ ([,;:)])/g, "$1").trim();
}

/**
 * Returns text with formulas between $ signs as plain words.
 */
export function speakText(text) {
  const parts = text.split("$").map((part, index) => {
    if (index % 2 === 1) {
      return " " + speakFormula(part) + " ";
    }
    return part;
  });
  return parts.join("").replace(/\s+/g, " ").replace(/ ([.,;:?!)])/g, "$1").trim();
}
