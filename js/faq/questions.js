// The questions and answers of the FAQ page.
//
// sandbox says what the button under an answer opens, in the form that
// js/sandbox/link.js expects. keywords are extra words for the search.

const r = String.raw;

const SINGULAR = { a: 1, b: 2, c: 0.5, d: 1 };

export const QUESTIONS = [
  {
    question: "Why do we need linear algebra when we already have regular algebra?",
    answer: r`Regular algebra handles one or two unknowns at a time. Linear algebra treats thousands of connected unknowns as one object, a matrix. A huge system of equations then becomes one question about how a matrix moves space.`,
    keywords: "use point purpose",
  },
  {
    question: "Where is linear algebra actually used outside of school?",
    answer: r`Turning the camera in a 3D game, training a neural network, compressing an image, ranking search results, filtering sound and keeping a drone level all come down to the same few operations: multiplying matrices, finding eigenvalues, and projecting vectors onto subspaces.`,
    keywords: "applications jobs real life machine learning graphics robotics",
  },
  {
    question: "How is a digital photo or a spreadsheet secretly a matrix?",
    answer: r`A grayscale photo is a grid of brightness numbers, one for each pixel. A spreadsheet is a table where each row is an item and each column is something you measured. Both are matrices, so changing the brightness, comparing items and compressing the data can all be written as matrix operations.`,
    keywords: "image pixels data table",
  },
  {
    question: "Why do we jump from 2D and 3D into 4D, 10D, or 1,000 dimensions?",
    answer: r`Here a dimension is not a place you can walk to. It is one number that you keep track of. A photo with 1,000 pixels is a point in 1,000 dimensions, and 50 sensor readings are a point in 50. The rules you see in 2D and 3D are the same rules there.`,
    keywords: "higher dimensional space",
  },
  {
    question: "Can’t a computer just solve these equations for me? Why learn the theory?",
    answer: r`A computer does the arithmetic. The theory tells you if a solution exists at all, why a small rounding error can ruin an answer, and how to shrink a problem with 10,000 variables to the few directions that matter.`,
    keywords: "software calculator rounding condition",
  },
  {
    question: "Is a vector an arrow in space or just a list of numbers?",
    answer: r`Both. The arrow is the picture, and the list is how you calculate with it. In a later course a vector is anything you can add and scale by the usual rules, such as a polynomial or a sound wave.`,
    keywords: "definition coordinates",
    sandbox: { mode: "map", matrix: { a: 1, b: 0, c: 0, d: 1 }, testVector: { x: 3, y: 2 }, layers: ["grid", "testVector"] },
  },
  {
    question: "What is the difference between a point and a vector if they look identical?",
    answer: r`A point is a place, like a pin on a map. A vector is a move, like "3 blocks east and 2 blocks north". You can start the same move anywhere. Drawing it from $(0, 0)$ is only a habit, and it makes the tip of the arrow and the point have the same coordinates.`,
    keywords: "position displacement direction",
  },
  {
    question: "What is a matrix, really? A box of data or an action that moves space?",
    answer: r`It can be both, and in this course the action matters most. The columns of $A$ say where $\hat{\imath}$ and $\hat{\jmath}$ land. Every other point follows them, because the grid lines stay straight, parallel and evenly spaced.`,
    keywords: "transformation linear map columns",
    sandbox: { mode: "map", matrix: { a: 1, b: -0.5, c: 0.5, d: 1.5 }, testVector: { x: 2, y: 1 }, layers: ["grid", "area", "testVector"] },
  },
  {
    question: "Why is matrix multiplication rows times columns instead of multiplying matching spots?",
    answer: r`The product $BA$ is defined to mean "do $A$, then do $B$", so $(BA)\mathbf{x} = B(A\mathbf{x})$. If you work out where $\hat{\imath}$ and $\hat{\jmath}$ end up after both steps, rows times columns is the formula that comes out. Multiplying matching spots does not chain two moves.`,
    keywords: "product compose dot entrywise",
    sandbox: { mode: "compose", matrix: { a: 2, b: 0, c: 0, d: 1 }, secondMatrix: { a: 1, b: 1, c: 0, d: 1 }, order: "BA", testVector: { x: 1, y: 2 }, layers: ["grid", "testVector"] },
  },
  {
    question: "Why does order matter in matrix multiplication (AB ≠ BA)?",
    answer: r`Because matrices are actions, and the order of actions often matters. Turn a book by 90° and then flip it over, and it does not end up the same way as if you flip it first. Some pairs do commute, for example two rotations of the plane.`,
    keywords: "commute commutative",
    sandbox: { mode: "compose", matrix: { a: 0, b: -1, c: 1, d: 0 }, secondMatrix: { a: 1, b: 1, c: 0, d: 1 }, order: "BA", testVector: { x: 2, y: 1 }, layers: ["grid", "testVector"] },
  },
  {
    question: "Why can’t we divide matrices, and what is an inverse instead?",
    answer: r`"Divide by $A$" is not clear when $AB \neq BA$, because it does not say on which side. So we multiply by the inverse $A^{-1}$, which undoes what $A$ did: $A^{-1}A = I$. It exists only when $A$ does not flatten space, which means $\det(A) \neq 0$.`,
    keywords: "invertible division undo",
    sandbox: { mode: "compose", matrix: { a: 2, b: 1, c: 1, d: 1 }, secondMatrix: { a: 1, b: -1, c: -1, d: 2 }, order: "BA", testVector: { x: 2, y: 1 }, layers: ["grid", "area", "testVector"] },
  },
  {
    question: "How does a system of equations turn into Ax = b?",
    answer: r`Collect the factors in the columns of $A$. Then the system asks one question: how much of each column do you need, $x_1$ of the first and $x_2$ of the second, so that they add up to $\mathbf{b}$? The other view, two lines that cross, shows the same solution.`,
    keywords: "linear equations solve column picture row picture",
    sandbox: { mode: "system", systemView: "column", matrix: { a: 2, b: -1, c: 1, d: 1 }, target: { x: 1, y: 2 }, layers: ["grid"] },
  },
  {
    question: "What does span mean in plain English?",
    answer: r`The span of some vectors is every place you can reach by scaling them and adding the results. Two arrows in different directions reach the whole plane. Two arrows on the same line only reach that line.`,
    keywords: "combination reach col column space",
    sandbox: { mode: "map", matrix: { a: 2, b: -1, c: 1, d: -0.5 }, layers: ["grid", "subspaces"] },
  },
  {
    question: "What does linear independence mean, and why should I care?",
    answer: r`Vectors are independent when none of them is redundant. If you remove any one, you reach fewer places. The payoff is that every vector in their span can be built from them in exactly one way.`,
    keywords: "dependent redundant unique",
    sandbox: { mode: "basis", matrix: { a: 1, b: 0, c: 0, d: 1 }, basis: { a: 2, b: -1, c: 1, d: 1 }, testVector: { x: 3, y: 3 }, layers: ["grid"] },
  },
  {
    question: "What is a basis, and why isn’t there just one standard grid for everything?",
    answer: r`A basis is a set of independent arrows that reaches the whole space. It works like a grid of your own. The standard grid is easy to draw, but another grid can fit the problem better. In a basis of eigenvectors, a complicated matrix only stretches along the axes.`,
    keywords: "coordinates change of basis eigenvectors",
    sandbox: { mode: "basis", matrix: { a: 2, b: 1, c: 1, d: 2 }, basis: { a: 1, b: -1, c: 1, d: 1 }, testVector: { x: 1, y: 3 }, layers: ["grid", "eigenvectors"] },
  },
  {
    question: "What is a subspace, and why must it always pass through the origin?",
    answer: r`A subspace is a flat piece of space, such as a line or a plane, that you cannot leave by adding its vectors or scaling them. Scaling by 0 is allowed too, and $0\mathbf{v} = \mathbf{0}$. So a line that misses $(0, 0)$ is not a subspace.`,
    keywords: "closed addition zero plane line",
  },
  {
    question: "What is the null space (kernel), and why do we care about vectors that turn into zero?",
    answer: r`The null space is the set of all inputs that $A$ sends to $\mathbf{0}$. If it holds more than $\mathbf{0}$, then $A$ loses information. Adding a null space vector to an input does not change the output, so different inputs share one output and no inverse exists.`,
    keywords: "Null(A) homogeneous nullity",
    sandbox: { mode: "map", matrix: SINGULAR, testVector: { x: 2, y: -1 }, layers: ["grid", "testVector", "subspaces"] },
  },
  {
    question: "What is the column space, and how does it tell me if a problem is solvable?",
    answer: r`The column space is the set of all outputs $A\mathbf{x}$, which is the span of the columns. $A\mathbf{x} = \mathbf{b}$ has a solution exactly when $\mathbf{b}$ is in it. In the sandbox, drag $\mathbf{b}$ onto the line and a solution appears.`,
    keywords: "Col(A) range image solvable consistent",
    sandbox: { mode: "system", systemView: "column", matrix: SINGULAR, target: { x: 1, y: 3 }, layers: ["grid"] },
  },
  {
    question: "What is the rank of a matrix, and what does it measure?",
    answer: r`The rank is the dimension of the output, so it counts how many independent directions survive. A $2 \times 2$ matrix of rank 2 keeps the plane, rank 1 flattens it onto a line, and rank 0 sends everything to one point.`,
    keywords: "pivots dimension collapse",
    sandbox: { mode: "map", matrix: SINGULAR, layers: ["grid", "area", "subspaces"] },
  },
  {
    question: "What is a determinant, and why does det(A) = 0 break everything?",
    answer: r`The determinant is the factor by which $A$ scales area in 2D, or volume in 3D. A minus sign means that space was flipped over. If $\det(A) = 0$, the area is gone. Many points share one image, so nothing can undo the step and $A^{-1}$ does not exist.`,
    keywords: "area volume singular negative zero inverse invertible",
    sandbox: { mode: "map", matrix: { a: 2, b: 0.5, c: 0.5, d: 1.5 }, layers: ["grid", "area"] },
  },
  {
    question: "What are eigenvalues and eigenvectors in plain English?",
    answer: r`A matrix turns most arrows away from their old direction. An eigenvector is an arrow that stays on its own line. Its eigenvalue $\lambda$ says what happens along that line: 2 doubles it, $\tfrac{1}{2}$ halves it, and $-1$ flips it.`,
    keywords: "lambda stretch direction diagonalization",
    sandbox: { mode: "map", matrix: { a: 2, b: 1, c: 1, d: 2 }, testVector: { x: 2, y: 0.5 }, layers: ["grid", "testVector", "eigenvectors"] },
  },
  {
    question: "Why do we care about orthogonality (perpendicular vectors) so much?",
    answer: r`Perpendicular directions do not affect each other. With an orthogonal basis you find each coordinate with one dot product, without solving a system. That makes projections and least squares simple, and the results are less sensitive to rounding errors.`,
    keywords: "right angle dot product projection least squares rotation",
    sandbox: { mode: "map", matrix: { a: 0.6, b: -0.8, c: 0.8, d: 0.6 }, testVector: { x: 2, y: 1 }, layers: ["grid", "testVector", "circle"] },
  },
];
