import { example, formula, lab, mistake, paragraph, question, theorem } from "./blocks.js";

const r = String.raw;
const FIRST_YEAR = ["102", "125", "126", "127"];

export const TRANSFORMATIONS = {
  slug: "transformations",
  part: 1,
  title: "Linear transformations, inverses and subspaces",
  hook: r`Every matrix is a map. Its input space and its output space split into four fundamental subspaces.`,
  facts: ["Columns are images of the basis", "BA is composition", "Matrix arithmetic", "Inverses by row reduction", "Invertible Matrix Theorem", "The four subspaces", "Rank-nullity"],
  sections: [
    {
      id: "linear-maps",
      title: "Matrices as linear maps",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`Print a grid on a sheet of rubber, pin it down at the origin, and then turn it, stretch it or slant it evenly. Where does each point go? It is enough to know this for two arrows.`),
        lab("linear-map"),
        paragraph(r`The point $(2, 1)$ is two steps along the first arrow and one along the second. After the map it is still two steps along the first image and one along the second. This is why the two images decide everything.`),
        paragraph(r`In symbols, the map $\mathbf{x} \mapsto A\mathbf{x}$ respects sums and multiples: $A(\mathbf{x} + \mathbf{y}) = A\mathbf{x} + A\mathbf{y}$ and $A(c\mathbf{x}) = c(A\mathbf{x})$. Maps with these two properties are called linear.`),
        paragraph(r`In pictures, a linear map keeps the origin in place. Grid lines stay straight, parallel and equally spaced. Only a matrix that is not invertible is different. It flattens the whole grid onto a line or a point.`),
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
        paragraph(r`Put on your socks and then your shoes, or the other way around. The order matters, and it matters for maps of the plane too. Compare both orders here.`),
        lab("composition"),
        paragraph(r`Doing $A$ first and then $B$ sends $\mathbf{x}$ to $B(A\mathbf{x})$. The product $BA$ is defined so that $(BA)\mathbf{x} = B(A\mathbf{x})$. You read it from right to left, because the matrix next to $\mathbf{x}$ acts first.`),
        theorem("The product, column by column", r`Column $j$ of $BA$ is $B$ times column $j$ of $A$.`, [
          r`Column $j$ of any matrix is its product with the standard basis vector $\mathbf{e}_j$.`,
          r`So column $j$ of $BA$ is $(BA)\mathbf{e}_j = B(A\mathbf{e}_j)$, and $A\mathbf{e}_j$ is column $j$ of $A$.`,
        ]),
        mistake(r`$AB = AC$ does not give $B = C$. If $A$ flattens space, different matrices can look the same after it. You may cancel $A$ when it is invertible.`),
        question(r`Is $(A + B)^2 = A^2 + 2AB + B^2$?`, r`Only when $AB = BA$. In general it is $A^2 + AB + BA + B^2$.`),
      ],
    },
    {
      id: "matrix-arithmetic",
      title: "Matrix arithmetic for any size",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`Three friends each buy some apples and some pears. Two shops have different prices. What does each friend pay in each shop? Put the amounts in one table and the prices in another. Every answer is a row of the first table times a column of the second.`),
        lab("product"),
        paragraph(r`So the entry of $AB$ in row $i$ and column $j$ is row $i$ of $A$ times column $j$ of $B$. Rows of $A$ and columns of $B$ must have the same length. An $m \times n$ matrix times an $n \times p$ matrix is an $m \times p$ matrix.`),
        paragraph(r`Adding is simpler. Two matrices of the same size are added entry by entry, and $cA$ multiplies every entry of $A$ by $c$. As maps, this means $(A + B)\mathbf{x} = A\mathbf{x} + B\mathbf{x}$ and $(cA)\mathbf{x} = c(A\mathbf{x})$.`),
        formula(r`\begin{bmatrix} 1 & 2 \\ 0 & 3 \end{bmatrix} + 2\begin{bmatrix} 4 & 0 \\ 1 & -1 \end{bmatrix} = \begin{bmatrix} 9 & 2 \\ 2 & 1 \end{bmatrix}`),
        paragraph(r`The transpose $A^T$ turns the rows of $A$ into columns. The entry of $A^T$ in row $i$ and column $j$ is the entry of $A$ in row $j$ and column $i$. A matrix with $A^T = A$ is called symmetric.`),
        formula(r`A = \begin{bmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{bmatrix}, \qquad A^T = \begin{bmatrix} 1 & 4 \\ 2 & 5 \\ 3 & 6 \end{bmatrix}`),
        theorem("Rules of matrix arithmetic", r`Whenever the sizes match, $(AB)C = A(BC)$, $A(B + C) = AB + AC$, $(A + B)^T = A^T + B^T$ and $(AB)^T = B^TA^T$.`, [
          r`Both $(AB)C$ and $A(BC)$ send $\mathbf{x}$ to $A(B(C\mathbf{x}))$. Matrices that do the same to every vector are equal.`,
          r`$A(B + C)$ sends $\mathbf{x}$ to $A(B\mathbf{x} + C\mathbf{x}) = AB\mathbf{x} + AC\mathbf{x}$, because $A$ respects sums.`,
          r`Swapping rows and columns before or after an addition gives the same entries, so $(A + B)^T = A^T + B^T$.`,
          r`Row $i$, column $j$ of $(AB)^T$ is row $j$ of $A$ times column $i$ of $B$. This is also row $i$ of $B^T$ times column $j$ of $A^T$.`,
        ]),
        example("One product by hand", [
          r`Let $A = \begin{bmatrix} 1 & 2 & 0 \\ 0 & 1 & 3 \end{bmatrix}$ and $B = \begin{bmatrix} 2 & 1 \\ 0 & 1 \\ 1 & 4 \end{bmatrix}$. The sizes are $2 \times 3$ and $3 \times 2$, so $AB$ is $2 \times 2$.`,
          r`Row 1 gives $1 \cdot 2 + 2 \cdot 0 + 0 \cdot 1 = 2$ and $1 \cdot 1 + 2 \cdot 1 + 0 \cdot 4 = 3$.`,
          r`Row 2 gives $0 \cdot 2 + 1 \cdot 0 + 3 \cdot 1 = 3$ and $0 \cdot 1 + 1 \cdot 1 + 3 \cdot 4 = 13$. So $AB = \begin{bmatrix} 2 & 3 \\ 3 & 13 \end{bmatrix}$.`,
        ]),
        mistake(r`A product can be 0 although no factor is 0. For $N = \begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}$ you get $N^2 = 0$. So $AB = 0$ does not tell you that $A = 0$ or $B = 0$.`),
        question(r`$A$ is $2 \times 3$ and $B$ is $3 \times 4$. Which of $AB$ and $BA$ exists, and how large is it?`, r`$AB$ exists and is $2 \times 4$. $BA$ does not exist, because the rows of $B$ have 4 entries and the columns of $A$ have only 2.`),
      ],
    },
    {
      id: "inverses",
      title: "Inverses and the Invertible Matrix Theorem",
      courses: FIRST_YEAR,
      uses: ["systems/row-reduction"],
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
      id: "inverse-by-elimination",
      title: "Finding an inverse by row reduction",
      courses: FIRST_YEAR,
      uses: ["systems/row-reduction"],
      blocks: [
        paragraph(r`You want a matrix $X$ with $AX = I$. Column 1 of this says $A\mathbf{x}_1 = \mathbf{e}_1$, column 2 says $A\mathbf{x}_2 = \mathbf{e}_2$, and so on. These systems all have the same left side, so one row reduction can solve them together.`),
        lab("inverse"),
        paragraph(r`Write $I$ next to $A$ and reduce until the left half is $I$. The right half is then $A^{-1}$. If the left half gets a row of zeros, stop. The matrix is not invertible.`),
        theorem("Why the right half is the inverse", r`If row operations turn $[A \mid I]$ into $[I \mid C]$, then $C = A^{-1}$.`, [
          r`Column $j$ of $C$ solves $A\mathbf{x} = \mathbf{e}_j$, because row operations do not change the solutions. So $AC = I$.`,
          r`$A$ was reduced to $I$, so it has $n$ pivots. By the Invertible Matrix Theorem it is invertible.`,
          r`Multiply $AC = I$ by $A^{-1}$ from the left. This gives $C = A^{-1}$.`,
        ]),
        example("The steps by hand", [
          r`Start with $\left[\begin{array}{cc|cc} 1 & 2 & 1 & 0 \\ 3 & 7 & 0 & 1 \end{array}\right]$ and subtract 3 times row 1 from row 2. This gives $\left[\begin{array}{cc|cc} 1 & 2 & 1 & 0 \\ 0 & 1 & -3 & 1 \end{array}\right]$.`,
          r`Subtract 2 times row 2 from row 1. This gives $\left[\begin{array}{cc|cc} 1 & 0 & 7 & -2 \\ 0 & 1 & -3 & 1 \end{array}\right]$.`,
          r`So $A^{-1} = \begin{bmatrix} 7 & -2 \\ -3 & 1 \end{bmatrix}$. Check one entry of $AA^{-1}$: $1 \cdot 7 + 2 \cdot (-3) = 1$.`,
        ]),
        mistake(r`To solve a single system $A\mathbf{x} = \mathbf{b}$, do not compute $A^{-1}$ first. Reducing $[A \mid \mathbf{b}]$ is less work and needs no inverse to exist.`),
        question(r`While reducing $[A \mid I]$ you get a row whose left half is all zeros. What does it tell you?`, r`$A$ has fewer than $n$ pivots, so it has no inverse. You can stop there.`),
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
      uses: ["systems/row-reduction"],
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
