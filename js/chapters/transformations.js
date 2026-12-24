import { example, lab, mistake, paragraph, question, theorem } from "./blocks.js";

const r = String.raw;
const FIRST_YEAR = ["102", "125", "126", "127"];

export const TRANSFORMATIONS = {
  slug: "transformations",
  part: 1,
  title: "Linear transformations, inverses and subspaces",
  hook: r`Every matrix is a map. Its input space and its output space split into four fundamental subspaces.`,
  facts: ["Columns are images of the basis", "BA is composition", "Invertible Matrix Theorem", "The four subspaces", "Rank-nullity"],
  sections: [
    {
      id: "linear-maps",
      title: "Matrices as linear maps",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`The map $\mathbf{x} \mapsto A\mathbf{x}$ respects sums and multiples: $A(\mathbf{x} + \mathbf{y}) = A\mathbf{x} + A\mathbf{y}$ and $A(c\mathbf{x}) = c(A\mathbf{x})$. Maps with these two properties are called linear.`),
        paragraph(r`In pictures, a linear map keeps the origin in place and turns an even grid into another even grid. Grid lines stay straight, parallel and equally spaced.`),
        theorem("Every linear map is a matrix", r`Every linear map $T: \mathbb{R}^n \to \mathbb{R}^m$ is $T(\mathbf{x}) = A\mathbf{x}$ for exactly one matrix $A$. Column $j$ of $A$ is $T(\mathbf{e}_j)$.`, [
          r`Write $\mathbf{x} = x_1\mathbf{e}_1 + \cdots + x_n\mathbf{e}_n$. Since $T$ is linear, $T(\mathbf{x}) = x_1T(\mathbf{e}_1) + \cdots + x_nT(\mathbf{e}_n)$.`,
          r`This is the matrix with the columns $T(\mathbf{e}_1), \dots, T(\mathbf{e}_n)$, multiplied by $\mathbf{x}$.`,
          r`No other matrix works, because $A\mathbf{e}_j$ is always column $j$ of $A$.`,
        ]),
        example("Reading a rotation off its columns", [
          r`A rotation by $\theta$ sends $(1, 0)$ to $(\cos\theta, \sin\theta)$.`,
          r`It sends $(0, 1)$ to $(-\sin\theta, \cos\theta)$, which is a quarter turn further.`,
          r`So its matrix is $\begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}$. There is no need to remember it.`,
        ]),
        mistake(r`$T(x, y) = (x + 1, y)$ moves every point the same way, but it is not linear. A linear map always sends $\mathbf{0}$ to $\mathbf{0}$.`),
        question(r`A linear map sends $(1, 0)$ to $(2, 1)$ and $(0, 1)$ to $(0, 3)$. Where does $(2, -1)$ go?`, r`To $2(2, 1) - (0, 3) = (4, -1)$.`),
      ],
    },
    {
      id: "composition",
      title: "Composition: does order matter?",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`Doing $A$ first and then $B$ sends $\mathbf{x}$ to $B(A\mathbf{x})$. The product $BA$ is defined so that $(BA)\mathbf{x} = B(A\mathbf{x})$. You read it from right to left, because the matrix next to $\mathbf{x}$ acts first.`),
        lab("composition"),
        theorem("The product, column by column", r`Column $j$ of $BA$ is $B$ times column $j$ of $A$.`, [
          r`Column $j$ of any matrix is its product with the standard basis vector $\mathbf{e}_j$.`,
          r`So column $j$ of $BA$ is $(BA)\mathbf{e}_j = B(A\mathbf{e}_j)$, and $A\mathbf{e}_j$ is column $j$ of $A$.`,
        ]),
        mistake(r`$AB = AC$ does not give $B = C$. If $A$ flattens space, different matrices can look the same after it. You may cancel $A$ when it is invertible.`),
        question(r`Is $(A + B)^2 = A^2 + 2AB + B^2$?`, r`Only when $AB = BA$. In general it is $A^2 + AB + BA + B^2$.`),
      ],
    },
    {
      id: "inverses",
      title: "Inverses and the Invertible Matrix Theorem",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`The inverse $A^{-1}$ undoes $A$, so $A^{-1}A = AA^{-1} = I$. It can exist only if $A$ never sends two points to the same place. Many different tests turn out to ask the same question.`),
        theorem("Invertible Matrix Theorem", r`For an $n \times n$ matrix $A$ these statements are all true or all false: $A$ is invertible. $A\mathbf{x} = \mathbf{0}$ only for $\mathbf{x} = \mathbf{0}$. $A$ has $n$ pivots. $A\mathbf{x} = \mathbf{b}$ has a solution for every $\mathbf{b}$. $\det(A) \neq 0$.`, [
          r`Invertible gives a trivial null space: if $A\mathbf{x} = \mathbf{0}$, then $\mathbf{x} = A^{-1}\mathbf{0} = \mathbf{0}$.`,
          r`A trivial null space gives $n$ pivots: a column without a pivot would give a free variable, and so a nonzero solution.`,
          r`With $n$ pivots the reduced form is $I$, so $A\mathbf{x} = \mathbf{b}$ can be solved for every $\mathbf{b}$.`,
          r`Solve $A\mathbf{x} = \mathbf{e}_j$ for each $j$ and use the solutions as the columns of $C$. Then $AC = I$. If $C\mathbf{x} = \mathbf{0}$, then $\mathbf{x} = AC\mathbf{x} = \mathbf{0}$, so the same steps give a matrix $D$ with $CD = I$. Then $A = A(CD) = (AC)D = D$, so $CA = I$ too and $A$ is invertible.`,
          r`Row operations only multiply the determinant by numbers that are not 0. So $\det(A) \neq 0$ exactly when the reduced form is $I$.`,
        ]),
        example("The inverse of a product", [
          r`To undo "first $A$, then $B$", undo $B$ first: $(BA)^{-1} = A^{-1}B^{-1}$.`,
          r`Check: $(BA)(A^{-1}B^{-1}) = B(AA^{-1})B^{-1} = BB^{-1} = I$.`,
        ]),
      ],
    },
    {
      id: "four-subspaces",
      title: "Column, row and null spaces",
      courses: ["125", "127"],
      blocks: [
        paragraph(r`A subspace of $\mathbb{R}^n$ is a set that contains $\mathbf{0}$ and that you cannot leave by adding its vectors or multiplying them by numbers. In $\mathbb{R}^3$ the subspaces are the point $\mathbf{0}$, lines through $\mathbf{0}$, planes through $\mathbf{0}$, and all of $\mathbb{R}^3$.`),
        mistake(r`A line that misses the origin is not a subspace. Multiplying one of its vectors by 0 gives $\mathbf{0}$, which is not on the line.`),
        paragraph(r`An $m \times n$ matrix takes inputs from $\mathbb{R}^n$ and gives outputs in $\mathbb{R}^m$. Two subspaces live on each side. The row space and the null space are in the input space. The column space and the null space of $A^T$ are in the output space.`),
        lab("subspaces"),
        theorem("The null space is perpendicular to the row space", r`If $A\mathbf{x} = \mathbf{0}$, then $\mathbf{x}$ is perpendicular to every combination of the rows of $A$.`, [
          r`Entry $i$ of $A\mathbf{x}$ is the dot product of row $i$ with $\mathbf{x}$. So $A\mathbf{x} = \mathbf{0}$ says that every row is perpendicular to $\mathbf{x}$.`,
          r`Then so is every combination of rows, because the dot product respects sums and multiples.`,
        ]),
        question(r`Is the set of all $(x, y)$ with $xy = 0$ a subspace of $\mathbb{R}^2$?`, r`No. It contains $(1, 0)$ and $(0, 1)$, but not their sum $(1, 1)$.`),
      ],
    },
    {
      id: "rank-nullity",
      title: "The rank-nullity theorem",
      courses: ["125", "127"],
      blocks: [
        paragraph(r`The rank counts the dimensions that survive in the output. The nullity counts the dimensions that are crushed to $\mathbf{0}$. Together they account for every input dimension.`),
        theorem("Rank-nullity", r`For an $m \times n$ matrix $A$, $\mathrm{rank}(A) + \mathrm{nullity}(A) = n$.`, [
          r`Row reduce $A$. The solutions of $A\mathbf{x} = \mathbf{0}$ do not change.`,
          r`Each pivot column adds 1 to the rank. Each of the other columns gives a free variable, which adds 1 to the dimension of the null space.`,
          r`There are $n$ columns, and each one is counted exactly once.`,
        ]),
        example("Counting without solving", [
          r`A $4 \times 6$ matrix has 6 columns, and its rank is at most 4.`,
          r`So its nullity is at least $6 - 4 = 2$. Six unknowns and four equations always leave at least two free variables.`,
          r`This is why a homogeneous system with more unknowns than equations always has a nonzero solution.`,
        ]),
        theorem("Rank and solutions", r`Let $A$ be $m \times n$ with rank $r$. If $r = m$, then $A\mathbf{x} = \mathbf{b}$ has a solution for every $\mathbf{b}$. If $r = n$, it never has more than one.`, [
          r`The column space has dimension $r$ and lies in $\mathbb{R}^m$. If $r = m$, it is all of $\mathbb{R}^m$, so every $\mathbf{b}$ is reached.`,
          r`If $r = n$, the nullity is $n - r = 0$. Two solutions differ by a vector in the null space, so they are equal.`,
        ]),
        mistake(r`Rank plus nullity is the number of columns, not the number of rows.`),
        question(r`A $3 \times 5$ matrix has rank 3. What is the dimension of its null space?`, r`$5 - 3 = 2$.`),
      ],
    },
  ],
  references: {
    strang: ["1.4 Matrix Notation and Matrix Multiplication", "1.6 Inverses and Transposes", "2.1 Vector Spaces and Subspaces", "2.4 The Four Fundamental Subspaces", "2.6 Linear Transformations"],
    hefferon: ["Two.I.2 Subspaces and Spanning Sets", "Three.II.2 Rangespace and Nullspace", "Three.III.1 Representing Linear Maps with Matrices", "Three.IV.2 Matrix Multiplication", "Three.IV.4 Inverses"],
    boyd: ["6. Matrices", "8. Linear equations", "10. Matrix multiplication", "11. Matrix inverses"],
  },
};
