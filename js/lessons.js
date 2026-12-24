// The lessons in the Guide tab. Each lesson is plain data, so adding one
// needs no new interface code. Text between $ signs is LaTeX.
//
// id         short name used in links, so do not change it later
// courses    the MATH courses that cover the topic
// tier       heading of the group in the lesson list
// hook       the idea in plain words
// theorem    the exact statement
// proof      the steps that show why the theorem is true
// example    matrix to load, with the test vector if the lesson needs one
// variation  a second matrix that breaks the idea or shows another case
// layers     the parts of the graph that the lesson needs
// challenge  a task, a check that returns true when it is done, and an
//            explanation to show afterwards

import { calculateEigen } from "./eigen.js";
import { calculateDeterminant, isClose, keepsShapes, transformPoint } from "./matrix.js";
import { calculateRank } from "./subspaces.js";

const TIER_1 = "1. Vectors and systems";
const TIER_2 = "2. Linear maps and determinants";
const TIER_3 = "3. Orthogonality";
const TIER_4 = "4. Eigenvalues";

/**
 * Returns true when a point is at the given coordinates.
 */
function isAt(point, x, y) {
  return isClose(point.x, x) && isClose(point.y, y);
}

/**
 * Returns true when the matrix equals its transpose.
 */
function isSymmetric(matrix) {
  return isClose(matrix.b, matrix.c);
}

export const LESSONS = [
  {
    id: "basis",
    courses: ["102", "125", "126", "127"],
    tier: TIER_1,
    title: "What the columns mean",
    hook: "A matrix is a set of instructions for two arrows. Once you know where $\\hat{\\imath}$ and $\\hat{\\jmath}$ land, every other point has to follow.",
    theorem: "Column 1 of $A$ is $A\\hat{\\imath}$, and column 2 of $A$ is $A\\hat{\\jmath}$.",
    proof: [
      "Every vector is $x_1\\hat{\\imath} + x_2\\hat{\\jmath}$. For $\\hat{\\imath}$ itself, $x_1 = 1$ and $x_2 = 0$.",
      "The rule for $A\\mathbf{x}$ then gives $A\\hat{\\imath} = 1 \\cdot (\\text{column 1}) + 0 \\cdot (\\text{column 2})$, which is column 1.",
      "The same steps with $x_1 = 0$ and $x_2 = 1$ give $A\\hat{\\jmath} = \\text{column 2}$.",
    ],
    example: { label: "Load a shear", matrix: { a: 1, b: 1, c: 0, d: 1 } },
    variation: { label: "Load a stretch", matrix: { a: 2, b: 0, c: 0, d: 0.5 } },
    layers: ["grid"],
    challenge: {
      prompt: "Drag the arrows so that $\\hat{\\imath}$ lands on $(0, 2)$ and $\\hat{\\jmath}$ lands on $(-1, 0)$.",
      isComplete: (matrix) => isAt({ x: matrix.a, y: matrix.c }, 0, 2) && isAt({ x: matrix.b, y: matrix.d }, -1, 0),
      success: "Look at the matrix. Its columns are exactly the two points you chose.",
    },
  },
  {
    id: "combination",
    courses: ["102", "125", "126", "127"],
    tier: TIER_1,
    title: "What Ax means",
    hook: "Multiplying a matrix by a vector is a recipe. Take $x_1$ copies of column 1, add $x_2$ copies of column 2, and you arrive at $A\\mathbf{x}$.",
    theorem: "$A\\mathbf{x} = x_1 (A\\hat{\\imath}) + x_2 (A\\hat{\\jmath})$",
    proof: [
      "Write $\\mathbf{x} = x_1\\hat{\\imath} + x_2\\hat{\\jmath}$.",
      "A matrix respects sums and multiples, so $A\\mathbf{x} = A(x_1\\hat{\\imath}) + A(x_2\\hat{\\jmath})$.",
      "The numbers $x_1$ and $x_2$ move out in front, which gives $x_1(A\\hat{\\imath}) + x_2(A\\hat{\\jmath})$.",
    ],
    example: { label: "Load example", matrix: { a: 2, b: -1, c: 1, d: 1 }, testVector: { x: 1, y: 1 } },
    variation: { label: "Try equal columns", matrix: { a: 1, b: 1, c: 1, d: 1 }, testVector: { x: 1, y: 1 } },
    layers: ["grid", "testVector"],
    challenge: {
      prompt: "Load the example. Then drag the black arrow $\\mathbf{x}$ until $A\\mathbf{x}$ lands on $(0, 3)$.",
      isComplete: (matrix, testVector) => isAt(transformPoint(matrix, testVector), 0, 3),
      success: "You just solved a linear system. The $\\mathbf{x}$ you found is the solution of $A\\mathbf{x} = \\mathbf{b}$ for $\\mathbf{b} = (0, 3)$.",
    },
  },
  {
    id: "systems",
    courses: ["102", "125", "126", "127"],
    tier: TIER_1,
    title: "When Ax = b has a solution",
    hook: "Solving $A\\mathbf{x} = \\mathbf{b}$ asks if the columns can reach $\\mathbf{b}$. If both columns lie on one line, most points are out of reach.",
    theorem: "$A\\mathbf{x} = \\mathbf{b}$ has a solution exactly when $\\mathbf{b}$ is in $\\mathrm{Col}(A)$. The solution is unique exactly when $\\mathrm{Null}(A)$ is only $\\mathbf{0}$.",
    proof: [
      "$A\\mathbf{x}$ is always a combination of the columns. So $A\\mathbf{x} = \\mathbf{b}$ can be solved exactly when $\\mathbf{b}$ is such a combination, which means $\\mathbf{b}$ is in $\\mathrm{Col}(A)$.",
      "Suppose $A\\mathbf{x} = \\mathbf{b}$ and $A\\mathbf{y} = \\mathbf{b}$. Subtracting gives $A(\\mathbf{x} - \\mathbf{y}) = \\mathbf{0}$, so $\\mathbf{x} - \\mathbf{y}$ is in $\\mathrm{Null}(A)$.",
      "If $\\mathrm{Null}(A)$ is only $\\mathbf{0}$, then $\\mathbf{x} = \\mathbf{y}$. If it contains some $\\mathbf{v} \\neq \\mathbf{0}$, then $\\mathbf{x} + \\mathbf{v}$ is a second solution.",
    ],
    example: { label: "One solution", matrix: { a: 2, b: 1, c: 0, d: 1 } },
    variation: { label: "Break it", matrix: { a: 1, b: 2, c: 0.5, d: 1 } },
    layers: ["grid", "testVector", "subspaces"],
    challenge: {
      prompt: "Press “Break it”. Then find an $\\mathbf{x}$ that is not zero but gives $A\\mathbf{x} = \\mathbf{0}$.",
      isComplete: (matrix, testVector) =>
        !isAt(testVector, 0, 0) && isAt(transformPoint(matrix, testVector), 0, 0),
      success: "You found a vector in $\\mathrm{Null}(A)$. Adding it to any solution gives another one, so there are infinitely many solutions or none.",
    },
  },
  {
    id: "determinant",
    courses: ["102", "125", "126", "127"],
    tier: TIER_2,
    title: "The determinant is an area",
    hook: "The determinant tells you how much a matrix grows or shrinks area. A negative sign means space was flipped over.",
    theorem: "$|\\det(A)|$ is the area of the shaded shape, and $\\det(A) = ad - bc$.",
    proof: [
      "Let $a \\neq 0$. Slide the tip $(b, d)$ parallel to $(a, c)$ until it reaches the y-axis. The base and height do not change, so the area does not change.",
      "The new tip is $(b, d) - \\frac{b}{a}(a, c) = (0, d - \\frac{bc}{a})$.",
      "The shape now has a vertical side of length $|d - \\frac{bc}{a}|$ and width $|a|$. Its area is $|a| \\cdot |d - \\frac{bc}{a}| = |ad - bc|$.",
      "If $a = 0$, the side $(0, c)$ is already vertical and the width is $|b|$. The area is $|bc|$. This equals $|ad - bc|$ too, because $a = 0$.",
    ],
    example: { label: "Load example", matrix: { a: 2, b: 1, c: 0, d: 1.5 } },
    variation: { label: "Flip space", matrix: { a: 0, b: 1, c: 1, d: 0 } },
    layers: ["grid", "area"],
    challenge: {
      prompt: "Make $\\det(A) = -2$, so that areas double and space is flipped.",
      isComplete: (matrix) => isClose(calculateDeterminant(matrix), -2),
      success: "The border is dashed because $\\hat{\\jmath}$ is now clockwise from $\\hat{\\imath}$.",
    },
  },
  {
    id: "rank-nullity",
    courses: ["125", "127", "225"],
    tier: TIER_2,
    title: "Rank and nullity",
    hook: "A matrix can flatten the plane onto a line. Every dimension the output loses is a dimension of points crushed to $\\mathbf{0}$.",
    theorem: "$\\mathrm{rank}(A) + \\mathrm{nullity}(A) = 2$ for every $2 \\times 2$ matrix.",
    proof: [
      "Row reduce $A$. This does not change the solutions of $A\\mathbf{x} = \\mathbf{0}$.",
      "Each column with a pivot adds 1 to the rank. Each column without a pivot gives one free variable, which adds 1 to the nullity.",
      "Every column is one or the other, and there are 2 columns. So the two numbers add up to 2.",
    ],
    example: { label: "Load rank 1", matrix: { a: 1, b: 2, c: 0.5, d: 1 } },
    variation: { label: "Load rank 2", matrix: { a: 1, b: 1, c: 0, d: 1 } },
    layers: ["grid", "subspaces"],
    challenge: {
      prompt: "Make a matrix whose null space is the line through $(1, 1)$.",
      isComplete: (matrix) => calculateRank(matrix) === 1 && isAt(transformPoint(matrix, { x: 1, y: 1 }), 0, 0),
      success: "The columns are opposites, so one copy of each cancels out. That is why $(1, 1)$ goes to $\\mathbf{0}$.",
    },
  },
  {
    id: "invertible",
    courses: ["102", "125", "126", "127"],
    tier: TIER_2,
    title: "When a matrix can be undone",
    hook: "A matrix can be undone only if it never sends two points to the same place. Once space is flat, there is no way back.",
    theorem: "These mean the same thing: $A^{-1}$ exists, $\\det(A) \\neq 0$, $\\mathrm{rank}(A) = 2$, and $\\mathrm{Null}(A)$ is only $\\mathbf{0}$.",
    proof: [
      "If $A^{-1}$ exists and $A\\mathbf{x} = \\mathbf{0}$, then $\\mathbf{x} = A^{-1}\\mathbf{0} = \\mathbf{0}$. So $\\mathrm{Null}(A)$ is only $\\mathbf{0}$.",
      "Then the nullity is 0, so $\\mathrm{rank}(A) = 2$. The columns do not lie on one line, so the area $|\\det(A)|$ is not 0.",
      "If $\\det(A) \\neq 0$, then $\\frac{1}{ad - bc}\\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix}$ is the inverse. This leads back to the first statement.",
    ],
    example: { label: "Load invertible", matrix: { a: 2, b: 1, c: 1, d: 1 } },
    variation: { label: "Break it", matrix: { a: 1, b: 0, c: 0, d: 0 } },
    layers: ["grid", "area", "subspaces"],
    challenge: {
      prompt: "Make $A$ impossible to undo without using a single 0 in the matrix.",
      isComplete: (matrix) =>
        calculateRank(matrix) === 1 &&
        !isClose(matrix.a, 0) &&
        !isClose(matrix.b, 0) &&
        !isClose(matrix.c, 0) &&
        !isClose(matrix.d, 0),
      success: "One column is a multiple of the other. Zeros do not break a matrix. Dependent columns do.",
    },
  },
  {
    id: "orthogonal",
    courses: ["126", "225", "227"],
    tier: TIER_3,
    title: "Matrices that keep lengths",
    hook: "Some matrices move space without stretching it. The unit circle stays a circle, and right angles stay right angles.",
    theorem: "$A$ is orthogonal when $A^T A = I$. This means its columns have length 1 and are perpendicular.",
    proof: [
      "The squared length of $A\\mathbf{x}$ is $(A\\mathbf{x})^T(A\\mathbf{x}) = \\mathbf{x}^T A^T A\\mathbf{x}$.",
      "If $A^T A = I$, this equals $\\mathbf{x}^T\\mathbf{x}$, the squared length of $\\mathbf{x}$. So lengths stay the same.",
      "In the same way, $(A\\mathbf{x})^T(A\\mathbf{y}) = \\mathbf{x}^T\\mathbf{y}$. Dot products stay the same, so angles do too.",
    ],
    example: { label: "Load a rotation", matrix: { a: 0.6, b: -0.8, c: 0.8, d: 0.6 } },
    variation: { label: "Break it", matrix: { a: 1, b: 1, c: 0, d: 1 } },
    layers: ["grid", "circle"],
    challenge: {
      prompt: "Make an orthogonal matrix that flips space over.",
      isComplete: (matrix) => keepsShapes(matrix) && isClose(calculateDeterminant(matrix), -1),
      success: "That is a reflection. Every orthogonal $2 \\times 2$ matrix is a rotation or a reflection.",
    },
  },
  {
    id: "eigenvectors",
    courses: ["102", "125", "126", "127"],
    tier: TIER_4,
    title: "Lines that stay in place",
    hook: "Most vectors get turned when a matrix acts. An eigenvector stays on its own line and is only stretched, by its eigenvalue.",
    theorem: "$\\mathbf{v} \\neq \\mathbf{0}$ is an eigenvector when $A\\mathbf{v} = \\lambda\\mathbf{v}$. The eigenvalues $\\lambda$ are the solutions of $\\det(A - \\lambda I) = 0$.",
    proof: [
      "Rewrite $A\\mathbf{v} = \\lambda\\mathbf{v}$ as $(A - \\lambda I)\\mathbf{v} = \\mathbf{0}$.",
      "A solution $\\mathbf{v} \\neq \\mathbf{0}$ exists exactly when $A - \\lambda I$ is not invertible, so $\\det(A - \\lambda I) = 0$.",
      "For a $2 \\times 2$ matrix this becomes $\\lambda^2 - \\mathrm{tr}(A)\\lambda + \\det(A) = 0$.",
    ],
    example: { label: "Load example", matrix: { a: 2, b: 1, c: 1, d: 2 } },
    variation: { label: "Break it", matrix: { a: 0, b: -1, c: 1, d: 0 } },
    layers: ["grid", "testVector", "eigenvectors"],
    challenge: {
      prompt: "Load the example. Then drag $\\mathbf{x}$ until $\\mathbf{x}$ and $A\\mathbf{x}$ lie on the same line.",
      isComplete: (matrix, testVector) => {
        const image = transformPoint(matrix, testVector);
        const areOnOneLine = isClose(testVector.x * image.y - testVector.y * image.x, 0);

        // The identity keeps every vector in place, so it does not count.
        const hasEigenvectorLines = calculateEigen(matrix).vectors.length > 0;
        return areOnOneLine && hasEigenvectorLines && !isAt(testVector, 0, 0);
      },
      success: "You found an eigenvector. $A\\mathbf{x}$ is exactly $\\lambda$ copies of $\\mathbf{x}$.",
    },
  },
  {
    id: "complex",
    courses: ["102", "125", "127"],
    tier: TIER_4,
    title: "When no line stays in place",
    hook: "If a matrix turns every direction, no real line can stay in place. The eigenvalues are then complex numbers.",
    theorem: "The eigenvalues are complex exactly when $\\mathrm{tr}(A)^2 < 4\\det(A)$. They come as a pair $a \\pm bi$.",
    proof: [
      "The eigenvalues of a real matrix solve $\\lambda^2 - \\mathrm{tr}(A)\\lambda + \\det(A) = 0$.",
      "The quadratic formula gives $\\lambda = \\frac{1}{2}\\left(\\mathrm{tr}(A) \\pm \\sqrt{\\mathrm{tr}(A)^2 - 4\\det(A)}\\right)$.",
      "The number under the root is negative exactly when $\\mathrm{tr}(A)^2 < 4\\det(A)$. The sign $\\pm$ then gives the pair $a \\pm bi$.",
    ],
    example: { label: "Load a spiral", matrix: { a: 1, b: -1, c: 1, d: 1 } },
    variation: { label: "Bring lines back", matrix: { a: 2, b: 1, c: 1, d: 2 } },
    layers: ["grid", "eigenvectors", "circle"],
    challenge: {
      prompt: "Make a matrix with eigenvalues $\\pm i$. You need $\\mathrm{tr}(A) = 0$ and $\\det(A) = 1$.",
      isComplete: (matrix) => isClose(matrix.a + matrix.d, 0) && isClose(calculateDeterminant(matrix), 1),
      success: "Applying this matrix four times brings every point back, because $i^4 = 1$.",
    },
  },
  {
    id: "defective",
    courses: ["225", "227"],
    tier: TIER_4,
    title: "Too few eigenvectors",
    hook: "Two matrices can share the same eigenvalues and still act differently. One of these only stretches, and the other also shears.",
    theorem: "A $2 \\times 2$ matrix is diagonalizable exactly when it has two independent eigenvectors.",
    proof: [
      "If $A = PDP^{-1}$ with $D$ diagonal, then $AP = PD$. This says that each column of $P$ is an eigenvector.",
      "$P$ is invertible, so its two columns are independent.",
      "For the other direction, use two independent eigenvectors as the columns of $P$. Then $AP = PD$ and $P^{-1}$ exists, so $A = PDP^{-1}$.",
    ],
    example: { label: "Load defective", matrix: { a: 2, b: 1, c: 0, d: 2 } },
    variation: { label: "Load diagonal", matrix: { a: 2, b: 0, c: 0, d: 2 } },
    layers: ["grid", "eigenvectors", "circle"],
    challenge: {
      prompt: "Make a matrix with only one eigenvector line whose eigenvalue is 1.",
      isComplete: (matrix) => {
        const eigen = calculateEigen(matrix);
        return eigen.type === "defective" && isClose(eigen.values[0], 1);
      },
      success: "That is a shear. It keeps one line fixed and slides everything else along it.",
    },
  },
  {
    id: "symmetric",
    courses: ["126", "225", "227"],
    tier: TIER_4,
    title: "Symmetric matrices",
    hook: "When a matrix equals its own transpose, its eigenvector lines always meet at a right angle.",
    theorem: "If $A = A^T$, then $A$ has real eigenvalues and two perpendicular eigenvectors.",
    proof: [
      "With $b = c$, the number under the root is $\\mathrm{tr}(A)^2 - 4\\det(A) = (a - d)^2 + 4b^2 \\geq 0$. So the eigenvalues are real.",
      "Let $A\\mathbf{v} = \\lambda\\mathbf{v}$ and $A\\mathbf{w} = \\mu\\mathbf{w}$ with $\\lambda \\neq \\mu$. Since $A = A^T$, $\\lambda(\\mathbf{v} \\cdot \\mathbf{w}) = (A\\mathbf{v}) \\cdot \\mathbf{w} = \\mathbf{v} \\cdot (A\\mathbf{w}) = \\mu(\\mathbf{v} \\cdot \\mathbf{w})$.",
      "So $(\\lambda - \\mu)(\\mathbf{v} \\cdot \\mathbf{w}) = 0$, which forces $\\mathbf{v} \\cdot \\mathbf{w} = 0$.",
      "If the eigenvalues are equal, then $a = d$ and $b = 0$. Every vector is an eigenvector, so perpendicular ones exist too.",
    ],
    example: { label: "Load symmetric", matrix: { a: 2, b: 1, c: 1, d: 1 } },
    variation: { label: "Break it", matrix: { a: 2, b: 1, c: 0, d: 1 } },
    layers: ["grid", "eigenvectors", "circle"],
    challenge: {
      prompt: "Make a symmetric matrix with one positive and one negative eigenvalue.",
      isComplete: (matrix) => isSymmetric(matrix) && calculateDeterminant(matrix) < 0,
      success: "The determinant is the product of the eigenvalues, so opposite signs always make it negative.",
    },
  },
];
