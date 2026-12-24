import { example, formula, lab, mistake, paragraph, question, theorem } from "./blocks.js";

const r = String.raw;
const FIRST_YEAR = ["102", "125", "126", "127"];

export const DETERMINANTS = {
  slug: "determinants",
  part: 1,
  title: "Determinants and volume",
  hook: r`The determinant is the signed factor by which a matrix scales area or volume. It is also the sharpest test for invertibility.`,
  facts: ["Signed area and volume", "Effect of row operations", "det(AB) = det(A) det(B)", "Permutations and cofactors"],
  sections: [
    {
      id: "signed-area",
      title: "Signed area, volume and orientation",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`The determinant measures how a square matrix changes area in $\mathbb{R}^2$, or volume in $\mathbb{R}^3$. Its sign tells you if the matrix flips space over. It is 0 exactly when the matrix flattens space.`),
        formula(r`\det\begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc`),
        lab("determinant"),
        theorem("Why it is an area", r`$|ad - bc|$ is the area of the parallelogram between $(a, c)$ and $(b, d)$.`, [
          r`Let $a \neq 0$. Slide the tip $(b, d)$ parallel to $(a, c)$ until it reaches the vertical axis. Base and height stay the same, so the area does too.`,
          r`The new tip is $(b, d) - \frac{b}{a}(a, c) = \left(0, d - \frac{bc}{a}\right)$.`,
          r`Now one side is vertical with length $\left|d - \frac{bc}{a}\right|$, and the width is $|a|$. The area is $|a|\left|d - \frac{bc}{a}\right| = |ad - bc|$.`,
          r`If $a = 0$, the side $(0, c)$ is already vertical and the width is $|b|$. The area is $|bc| = |ad - bc|$.`,
        ]),
        paragraph(r`In $\mathbb{R}^3$ the unit cube becomes a slanted box, and $|\det(A)|$ is its volume. The sign is positive when the three columns, in order, still follow the right-hand rule.`),
        mistake(r`$\det(A) = 0$ does not mean $A = 0$. It means that the columns are dependent, so the shape is flat.`),
        question(r`A triangle has area 5. What is its area after $\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$ acts on it?`, r`$|\det(A)| = |1 - 4| = 3$, so the area is 15. The triangle is also flipped over.`),
      ],
    },
    {
      id: "row-operations",
      title: "How row operations change the determinant",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`For a large matrix, the fastest way to a determinant is row reduction. You only have to keep track of what each move does.`),
        theorem("The three rules", r`Swapping two rows changes the sign. Multiplying a row by $k$ multiplies the determinant by $k$. Adding a multiple of one row to another changes nothing.`, [
          r`The first two rules are part of what defines the determinant. It changes sign when two rows are swapped, and it is linear in each row while the others stay fixed. Linear also means that a sum in one row can be split.`,
          r`If two rows are equal, swapping them changes the sign but not the matrix. So the determinant equals its own negative and is 0.`,
          r`Add $c$ times row $i$ to row $j$ and split the sum in row $j$. The extra part is $c$ times a determinant with two equal rows, which is 0.`,
        ]),
        example("A determinant by row reduction", [
          r`Start with $A = \begin{bmatrix} 0 & 1 & 2 \\ 1 & 1 & 1 \\ 2 & 4 & 3 \end{bmatrix}$ and swap rows 1 and 2. The sign changes once.`,
          r`Subtract 2 times row 1 from row 3, then 2 times row 2 from row 3. Nothing changes. The result is $\begin{bmatrix} 1 & 1 & 1 \\ 0 & 1 & 2 \\ 0 & 0 & -3 \end{bmatrix}$.`,
          r`The determinant of a triangular matrix is the product of its diagonal, here $-3$. With one swap, $\det(A) = 3$.`,
        ]),
        mistake(r`$\det(2A)$ is not $2\det(A)$. For an $n \times n$ matrix every row is doubled, so it is $2^n\det(A)$.`),
        question(r`$\det(A) = 5$ for a $3 \times 3$ matrix. What is the determinant after you double row 1 and swap rows 2 and 3?`, r`$5 \cdot 2 \cdot (-1) = -10$.`),
      ],
    },
    {
      id: "multiplicativity",
      title: "Determinants multiply",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`If $A$ scales every area by 3 and $B$ scales every area by 2, doing one after the other scales areas by 6. The signs multiply too, because two flips cancel.`),
        theorem("Determinants multiply", r`$\det(BA) = \det(B)\det(A)$ for square matrices of the same size.`, [
          r`If $A$ is not invertible, then $A\mathbf{x} = \mathbf{0}$ for some $\mathbf{x} \neq \mathbf{0}$, so $BA\mathbf{x} = \mathbf{0}$ too. Both sides are 0.`,
          r`If $B$ is not invertible but $A$ is, take $\mathbf{y} \neq \mathbf{0}$ with $B\mathbf{y} = \mathbf{0}$ and set $\mathbf{x} = A^{-1}\mathbf{y}$. Then $BA\mathbf{x} = \mathbf{0}$, so both sides are 0 again.`,
          r`If $B$ is invertible, it is a product of matrices $E$ that each do one row operation. Multiplying $A$ by $E$ performs that operation, so $\det(EA) = \det(E)\det(A)$. Using this once for each factor gives the result.`,
        ]),
        example("What follows from it", [
          r`$\det(A)\det(A^{-1}) = \det(I) = 1$, so $\det(A^{-1}) = \dfrac{1}{\det(A)}$.`,
          r`$\det(AB) = \det(BA)$, even when $AB \neq BA$.`,
          r`$\det(P^{-1}AP) = \det(A)$, so the determinant does not depend on the basis.`,
        ]),
        mistake(r`Determinants do not add. For $A = B = I$ in the plane, $\det(A + B) = \det(2I) = 4$, but $\det(A) + \det(B) = 2$.`),
        question(r`Can $A^2 = -I$ hold for a real $3 \times 3$ matrix?`, r`No. It would give $\det(A)^2 = \det(-I) = -1$, but a square is not negative.`),
      ],
    },
    {
      id: "permutations",
      title: "Permutations, parity and cofactors",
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
        paragraph(r`Grouping the terms by the entry they use in one row gives cofactor expansion. Let $M_{ij}$ be the matrix without row $i$ and column $j$.`),
        formula(r`\det(A) = \sum_{j=1}^{n} (-1)^{i+j}\, a_{ij}\, \det(M_{ij})`),
        example("Expanding along a good row", [
          r`For $A = \begin{bmatrix} 2 & 5 & 1 \\ 0 & 3 & 0 \\ 4 & 7 & 6 \end{bmatrix}$ use row 2, because it has two zeros.`,
          r`Only $a_{22} = 3$ counts, with sign $(-1)^{2+2} = 1$. So $\det(A) = 3\det\begin{bmatrix} 2 & 1 \\ 4 & 6 \end{bmatrix} = 3 \cdot 8 = 24$.`,
        ]),
      ],
    },
  ],
  references: {
    strang: ["4.1 Introduction", "4.2 Properties of the Determinant", "4.3 Formulas for the Determinant", "4.4 Applications of Determinants"],
    hefferon: ["Four.I.2 Properties of Determinants", "Four.I.3 The Permutation Expansion", "Four.I.4 Determinants Exist", "Four.II.1 Determinants as Size Functions", "Four.III.1 Laplace's Expansion"],
    boyd: [],
  },
  referenceNote: "The Boyd and Vandenberghe slides do not cover determinants.",
};
