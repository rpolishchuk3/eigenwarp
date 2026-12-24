import { example, formula, lab, mistake, paragraph, question, theorem } from "./blocks.js";

const r = String.raw;
const FIRST_YEAR = ["102", "125", "126", "127"];

export const MATRICES = {
  slug: "matrices",
  tier: "Linear maps, subspaces and determinants",
  title: "Matrices, subspaces and determinants",
  hook: r`A matrix is a map. Its subspaces show what it keeps and what it loses, and its determinant shows how it changes area.`,
  facts: ["AB is composition", "Invertible Matrix Theorem", "Rank-nullity", "Determinant as signed volume", "Direct sums and quotients"],
  sections: [
    {
      id: "products",
      title: "Matrix products are compositions",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`The map $\mathbf{x} \mapsto A\mathbf{x}$ respects sums and multiples. Maps with this property are called linear, and every linear map from $\mathbb{R}^n$ to $\mathbb{R}^m$ comes from exactly one matrix. Its columns are the images of the standard basis vectors.`),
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
      id: "subspaces",
      title: "Subspaces, bases and dimension",
      courses: ["125", "127", "225"],
      blocks: [
        paragraph(r`A subspace of $\mathbb{R}^n$ is a set that contains $\mathbf{0}$ and that you cannot leave by adding its vectors or multiplying them by numbers. In $\mathbb{R}^3$ the subspaces are the point $\mathbf{0}$, lines through $\mathbf{0}$, planes through $\mathbf{0}$, and all of $\mathbb{R}^3$.`),
        mistake(r`A line that misses the origin is not a subspace. Multiplying one of its vectors by 0 gives $\mathbf{0}$, which is not on the line.`),
        paragraph(r`A basis is an independent set of vectors that spans the subspace. It gives every vector exactly one address. The number of vectors in a basis is the dimension, and it is the same for every basis.`),
        theorem("Coordinates are unique", r`If $\mathbf{b}_1, \dots, \mathbf{b}_k$ is a basis of $W$, every vector of $W$ is a combination of the basis vectors in exactly one way.`, [
          r`At least one way exists, because a basis spans $W$.`,
          r`Suppose $c_1\mathbf{b}_1 + \cdots + c_k\mathbf{b}_k = d_1\mathbf{b}_1 + \cdots + d_k\mathbf{b}_k$. Subtracting gives $(c_1 - d_1)\mathbf{b}_1 + \cdots + (c_k - d_k)\mathbf{b}_k = \mathbf{0}$.`,
          r`The basis vectors are independent, so every $c_i - d_i = 0$. The two ways are the same.`,
        ]),
        question(r`Is the set of all $(x, y)$ with $xy = 0$ a subspace of $\mathbb{R}^2$?`, r`No. It contains $(1, 0)$ and $(0, 1)$, but not their sum $(1, 1)$.`),
      ],
    },
    {
      id: "four-subspaces",
      title: "The four subspaces and rank-nullity",
      courses: ["125", "127", "225"],
      blocks: [
        paragraph(r`An $m \times n$ matrix takes inputs from $\mathbb{R}^n$ and gives outputs in $\mathbb{R}^m$. Two subspaces live on each side. The row space and the null space are in the input space. The column space and the null space of $A^T$ are in the output space.`),
        lab("subspaces"),
        theorem("Rank-nullity", r`For an $m \times n$ matrix $A$, $\mathrm{rank}(A) + \mathrm{nullity}(A) = n$.`, [
          r`Row reduce $A$. The solutions of $A\mathbf{x} = \mathbf{0}$ do not change.`,
          r`Each pivot column adds 1 to the rank. Each of the other columns gives a free variable, which adds 1 to the dimension of the null space.`,
          r`There are $n$ columns, and each one is counted exactly once.`,
        ]),
        theorem("The null space is perpendicular to the row space", r`If $A\mathbf{x} = \mathbf{0}$, then $\mathbf{x}$ is perpendicular to every combination of the rows of $A$.`, [
          r`Entry $i$ of $A\mathbf{x}$ is the dot product of row $i$ with $\mathbf{x}$. So $A\mathbf{x} = \mathbf{0}$ says that every row is perpendicular to $\mathbf{x}$.`,
          r`Then so is every combination of rows, because the dot product respects sums and multiples.`,
        ]),
        question(r`A $3 \times 5$ matrix has rank 3. What is the dimension of its null space?`, r`$5 - 3 = 2$.`),
      ],
    },
    {
      id: "determinants",
      title: "Determinants",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`The determinant measures how a square matrix changes area in $\mathbb{R}^2$, or volume in $\mathbb{R}^3$. Its sign tells you if the matrix flips space over. It is 0 exactly when the matrix flattens space.`),
        lab("determinant"),
        paragraph(r`Row operations follow the same rules as column operations. A swap changes the sign, multiplying a row by $k$ multiplies the determinant by $k$, and adding a multiple of one row to another changes nothing. That makes row reduction the fastest way to compute a large determinant by hand.`),
        theorem("Determinants multiply", r`$\det(BA) = \det(B)\det(A)$ for square matrices of the same size.`, [
          r`If $A$ is not invertible, then $A\mathbf{x} = \mathbf{0}$ for some $\mathbf{x} \neq \mathbf{0}$, so $BA\mathbf{x} = \mathbf{0}$ too. Both sides are 0.`,
          r`If $B$ is not invertible but $A$ is, take $\mathbf{y} \neq \mathbf{0}$ with $B\mathbf{y} = \mathbf{0}$ and set $\mathbf{x} = A^{-1}\mathbf{y}$. Then $BA\mathbf{x} = \mathbf{0}$, so both sides are 0 again.`,
          r`If $B$ is invertible, it is a product of matrices $E$ that each do one row operation. Multiplying $A$ by $E$ performs that operation, so $\det(EA) = \det(E)\det(A)$. Using this once for each factor gives the result.`,
        ]),
        mistake(r`$\det(2A)$ is not $2\det(A)$. For an $n \times n$ matrix every row is doubled, so it is $2^n\det(A)$.`),
      ],
    },
    {
      id: "permutations",
      title: "Permutations and the sign of a determinant",
      courses: ["127"],
      blocks: [
        paragraph(r`The full formula picks one entry from each row, never using a column twice, and multiplies them. Each way of picking is a permutation $\sigma$ of $1, \dots, n$. The determinant adds up all these products with signs.`),
        formula(r`\det(A) = \sum_{\sigma} \mathrm{sgn}(\sigma)\, a_{1\sigma(1)}\, a_{2\sigma(2)} \cdots a_{n\sigma(n)}`),
        paragraph(r`The sign is $+1$ if $\sigma$ can be built from an even number of swaps, and $-1$ if it needs an odd number. For $n = 2$ there are two permutations. Doing nothing gives $+a_{11}a_{22}$, and one swap gives $-a_{12}a_{21}$. Together they are $ad - bc$.`),
        theorem("The sign makes sense", r`No permutation is a product of both an even and an odd number of swaps.`, [
          r`Count the inversions of $\sigma$. These are the pairs that are in the wrong order.`,
          r`Swapping two neighbours changes the number of inversions by exactly 1. A swap of two entries that are $k$ places apart can be done with $2k - 1$ neighbour swaps, which is an odd number.`,
          r`So every swap changes the number of inversions from even to odd or back. The number of swaps used is even exactly when the number of inversions is even, and that depends only on $\sigma$.`,
        ]),
        paragraph(r`Permutations can be composed and undone, and doing nothing is one of them. That makes them a group. The sign respects composition: $\mathrm{sgn}(\sigma\tau) = \mathrm{sgn}(\sigma)\,\mathrm{sgn}(\tau)$.`),
        question(r`How many terms does the formula have for a $4 \times 4$ matrix?`, r`$4! = 24$. This is why nobody uses it for large matrices.`),
      ],
    },
    {
      id: "vector-spaces",
      title: "Abstract vector spaces, fields and linear maps",
      courses: ["127", "225", "227"],
      blocks: [
        paragraph(r`Nothing in the last sections used the fact that vectors are lists of numbers. We only added them and multiplied them by scalars. A vector space is any set where these two operations follow the usual rules. Polynomials, matrices and continuous functions all qualify.`),
        paragraph(r`The scalars come from a field, which is a number system where you can add, subtract, multiply, and divide by anything except 0. The real numbers $\mathbb{R}$ and the complex numbers $\mathbb{C}$ are fields. The integers are not, because $1/2$ is missing.`),
        theorem("A basis turns a map into a matrix", r`Let $T: V \to W$ be linear. Choose a basis $\mathbf{b}_1, \dots, \mathbf{b}_n$ of $V$ and a basis of $W$. Then $T$ is described by the matrix whose column $j$ holds the coordinates of $T(\mathbf{b}_j)$.`, [
          r`Write $\mathbf{v} = c_1\mathbf{b}_1 + \cdots + c_n\mathbf{b}_n$. Since $T$ is linear, $T(\mathbf{v}) = c_1T(\mathbf{b}_1) + \cdots + c_nT(\mathbf{b}_n)$.`,
          r`Taking coordinates in $W$ also respects sums and multiples. So the coordinates of $T(\mathbf{v})$ are the same combination of the columns, which is the matrix times $(c_1, \dots, c_n)$.`,
        ]),
        example("The derivative as a matrix", [
          r`On polynomials of degree at most 2, use the basis $1, x, x^2$.`,
          r`The derivatives are $0$, $1$ and $2x$. Their coordinates are the columns of $D = \begin{bmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{bmatrix}$.`,
          r`The rank is 2 and the nullity is 1. The null space holds the constant polynomials.`,
        ]),
        question(r`Is $T(\mathbf{v}) = \mathbf{v} + \mathbf{w}$ linear for a fixed $\mathbf{w} \neq \mathbf{0}$?`, r`No. A linear map sends $\mathbf{0}$ to $\mathbf{0}$, but $T(\mathbf{0}) = \mathbf{w}$.`),
      ],
    },
    {
      id: "direct-sums",
      title: "Direct sums and quotients",
      courses: ["227"],
      blocks: [
        paragraph(r`$V$ is the direct sum $U \oplus W$ of two subspaces when every vector is $\mathbf{u} + \mathbf{w}$ in exactly one way. This splits a problem into two smaller ones.`),
        theorem("Test for a direct sum", r`Let $V = U + W$, so that every vector is some $\mathbf{u} + \mathbf{w}$. The sum is direct exactly when $U \cap W$ contains only $\mathbf{0}$.`, [
          r`Suppose $U \cap W$ contains only $\mathbf{0}$ and $\mathbf{u} + \mathbf{w} = \mathbf{u}' + \mathbf{w}'$. Then $\mathbf{u} - \mathbf{u}' = \mathbf{w}' - \mathbf{w}$ is in both subspaces, so it is $\mathbf{0}$, and the two ways are the same.`,
          r`Suppose some $\mathbf{z} \neq \mathbf{0}$ is in both. Then $\mathbf{0} = \mathbf{0} + \mathbf{0} = \mathbf{z} + (-\mathbf{z})$ are two different ways to write $\mathbf{0}$, so the sum is not direct.`,
        ]),
        paragraph(r`A quotient does the opposite of choosing a subspace. It ignores one. In $V/W$, two vectors count as equal when their difference is in $W$. The elements are the parallel copies $\mathbf{v} + W$.`),
        paragraph(r`You have already seen this picture. In the lab above, all points on the dotted line $\mathbf{x} + \mathrm{Null}(A)$ have the same image. If you treat each such line as a single point, $A$ no longer sends two points to the same place.`),
        theorem("First isomorphism theorem", r`For a linear map $T: V \to W$, the rule $\mathbf{v} + \ker T \mapsto T(\mathbf{v})$ is an isomorphism from $V / \ker T$ to the image of $T$.`, [
          r`The rule does not depend on the choice of $\mathbf{v}$: $\mathbf{v} + \ker T = \mathbf{v}' + \ker T$ means $T(\mathbf{v} - \mathbf{v}') = \mathbf{0}$, which means $T(\mathbf{v}) = T(\mathbf{v}')$.`,
          r`Reading the same line backwards shows that different elements of $V / \ker T$ have different images.`,
          r`The rule is linear because $T$ is, and it clearly reaches every vector in the image.`,
        ]),
        question(r`If $\dim V = 5$ and $\dim W = 2$ for a subspace $W$, what is $\dim(V/W)$?`, r`$5 - 2 = 3$.`),
      ],
    },
  ],
  references: {
    strang: ["1.4 Matrix Notation and Matrix Multiplication", "1.6 Inverses and Transposes", "2.1 Vector Spaces and Subspaces", "2.4 The Four Fundamental Subspaces", "2.6 Linear Transformations", "4.2 Properties of the Determinant", "4.3 Formulas for the Determinant", "Appendix A Intersection, Sum, and Product of Spaces"],
    hefferon: ["Two.I.1 Vector space, Definition and Examples", "Two.I.2 Subspaces and Spanning Sets", "Two.III.1 Basis", "Two.III.4 Combining Subspaces", "Two, Topic: Fields", "Three.II.2 Rangespace and Nullspace", "Three.III.1 Representing Linear Maps with Matrices", "Three.IV.2 Matrix Multiplication", "Three.IV.4 Inverses", "Four.I.3 The Permutation Expansion", "Four.II.1 Determinants as Size Functions"],
    boyd: ["6. Matrices", "8. Linear equations", "10. Matrix multiplication", "11. Matrix inverses"],
  },
  referenceNote: "Strang and Hefferon do not treat quotient spaces as a topic of their own. The Boyd and Vandenberghe slides do not cover determinants.",
};
