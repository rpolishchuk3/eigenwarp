import { example, formula, lab, mistake, paragraph, question, theorem } from "./blocks.js";

const r = String.raw;
const FIRST_YEAR = ["102", "125", "126", "127"];

export const EIGENVALUES = {
  slug: "eigenvalues",
  tier: "Eigenvalues, change of basis and canonical forms",
  title: "Eigenvalues, change of basis and canonical forms",
  hook: r`Choose the right basis, and a complicated matrix becomes a simple one.`,
  facts: ["Characteristic polynomial", "Similarity", "Powers of a matrix", "Cayley-Hamilton", "Jordan form"],
  sections: [
    {
      id: "eigenvalues",
      title: "Eigenvalues and eigenvectors",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`An eigenvector of $A$ is a nonzero vector that stays on its own line: $A\mathbf{v} = \lambda\mathbf{v}$. The number $\lambda$ is its eigenvalue. It stretches the vector, shrinks it, flips it, or sends it to $\mathbf{0}$.`),
        theorem("Finding eigenvalues", r`$\lambda$ is an eigenvalue of $A$ exactly when $\det(A - \lambda I) = 0$.`, [
          r`$A\mathbf{v} = \lambda\mathbf{v}$ is the same as $(A - \lambda I)\mathbf{v} = \mathbf{0}$.`,
          r`This has a solution $\mathbf{v} \neq \mathbf{0}$ exactly when $A - \lambda I$ is not invertible, which means that its determinant is 0.`,
        ]),
        example("A full calculation", [
          r`Let $A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$. Then $\det(A - \lambda I) = (2 - \lambda)^2 - 1 = (\lambda - 1)(\lambda - 3)$.`,
          r`For $\lambda = 3$, solve $\begin{bmatrix} -1 & 1 \\ 1 & -1 \end{bmatrix}\mathbf{v} = \mathbf{0}$. This gives multiples of $(1, 1)$.`,
          r`For $\lambda = 1$, solve $\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}\mathbf{v} = \mathbf{0}$. This gives multiples of $(1, -1)$.`,
        ]),
        mistake(r`An eigenvalue may be 0, but an eigenvector may not be $\mathbf{0}$. The eigenvalue 0 means that $A$ is not invertible, and its eigenvectors are the nonzero vectors in $\mathrm{Null}(A)$.`),
        question(r`What are the eigenvalues of a triangular matrix?`, r`The entries on its diagonal, because $\det(A - \lambda I)$ is the product of the numbers $a_{ii} - \lambda$.`),
      ],
    },
    {
      id: "complex-numbers",
      title: "Complex numbers and rotations",
      courses: ["102", "125", "127"],
      blocks: [
        paragraph(r`A rotation by 90° leaves no real line in place, so it has no real eigenvectors. Its characteristic polynomial is $\lambda^2 + 1$, with roots $\pm i$. Complex numbers $a + bi$, with $i^2 = -1$, make sure that every polynomial has a root.`),
        paragraph(r`The conjugate of $z = a + bi$ is $\overline{z} = a - bi$, and $z\overline{z} = a^2 + b^2 = |z|^2$. In polar form $z = |z|(\cos\theta + i\sin\theta)$. Multiplying complex numbers multiplies their lengths and adds their angles.`),
        theorem("Complex eigenvalues come in pairs", r`If a real matrix $A$ has the eigenvalue $\lambda$ with eigenvector $\mathbf{v}$, then $\overline{\lambda}$ is an eigenvalue with eigenvector $\overline{\mathbf{v}}$.`, [
          r`Take the conjugate of both sides of $A\mathbf{v} = \lambda\mathbf{v}$. Since $A$ is real, $\overline{A} = A$, and this gives $A\overline{\mathbf{v}} = \overline{\lambda}\,\overline{\mathbf{v}}$.`,
        ]),
        paragraph(r`A real $2 \times 2$ matrix with eigenvalues $a \pm bi$ and $b \neq 0$ acts, in a suitable basis, as a rotation combined with scaling by $\sqrt{a^2 + b^2}$.`),
        question(r`What are the eigenvalues of a rotation by $\theta$?`, r`$\cos\theta \pm i\sin\theta$. They are real only when $\theta$ is a multiple of 180°.`),
      ],
    },
    {
      id: "change-of-basis",
      title: "Change of basis and similarity",
      courses: ["225", "227"],
      blocks: [
        paragraph(r`A vector is not its coordinates. Coordinates are an address, and the address depends on the basis. If the basis vectors are the columns of $P$, then $\mathbf{v} = P[\mathbf{v}]_{\mathcal{B}}$, so $[\mathbf{v}]_{\mathcal{B}} = P^{-1}\mathbf{v}$.`),
        lab("change-of-basis"),
        theorem("The matrix of a map in a new basis", r`If $A$ is the matrix of a map in the standard basis, its matrix in the basis $\mathcal{B}$ is $P^{-1}AP$.`, [
          r`Start with the coordinates $[\mathbf{v}]_{\mathcal{B}}$. Multiplying by $P$ gives the actual vector $\mathbf{v}$.`,
          r`Multiplying by $A$ applies the map. Multiplying by $P^{-1}$ turns the result back into $\mathcal{B}$ coordinates.`,
          r`So $[A\mathbf{v}]_{\mathcal{B}} = P^{-1}AP[\mathbf{v}]_{\mathcal{B}}$.`,
        ]),
        paragraph(r`Matrices $A$ and $P^{-1}AP$ are called similar. They describe the same map, so they share everything that does not depend on the basis: determinant, trace, rank and eigenvalues.`),
        mistake(r`$P$ turns new coordinates into old ones, which is the opposite of what many people expect. Its columns are the new basis vectors written in the old basis.`),
        mistake(r`Matrices with the same eigenvalues need not be similar. $\begin{bmatrix} 2 & 1 \\ 0 & 2 \end{bmatrix}$ and $2I$ are not, because $P^{-1}(2I)P = 2I$ for every $P$.`),
      ],
    },
    {
      id: "diagonalization",
      title: "Diagonalization and powers",
      courses: ["225", "227"],
      blocks: [
        paragraph(r`If there is a basis of eigenvectors, use it. In that basis the map only stretches along the axes, so its matrix is diagonal: $A = PDP^{-1}$.`),
        theorem("When a matrix is diagonalizable", r`An $n \times n$ matrix is diagonalizable exactly when it has $n$ independent eigenvectors. Having $n$ different eigenvalues is enough.`, [
          r`$A = PDP^{-1}$ is the same as $AP = PD$ with $P$ invertible. Column by column this says $A\mathbf{p}_j = \lambda_j\mathbf{p}_j$. So the columns of $P$ must be $n$ independent eigenvectors.`,
          r`Now let all eigenvalues be different, and suppose the eigenvectors were dependent. Take a relation $c_1\mathbf{v}_1 + \cdots + c_k\mathbf{v}_k = \mathbf{0}$ with as few terms as possible and all $c_i \neq 0$. Since eigenvectors are not $\mathbf{0}$, $k \geq 2$.`,
          r`Apply $A$ and subtract $\lambda_k$ times the relation. The last term cancels, and $c_1(\lambda_1 - \lambda_k)\mathbf{v}_1 + \cdots + c_{k-1}(\lambda_{k-1} - \lambda_k)\mathbf{v}_{k-1} = \mathbf{0}$ is a shorter relation with nonzero factors. That is impossible, so the eigenvectors are independent.`,
        ]),
        formula(r`A^k = (PDP^{-1})(PDP^{-1})\cdots(PDP^{-1}) = PD^kP^{-1}`),
        lab("powers"),
        paragraph(r`Taking powers of $D$ only takes powers of the eigenvalues. After many steps, the eigenvalue with the largest absolute value decides what happens. This is used to predict populations, rank web pages and test if a system is stable.`),
        mistake(r`A repeated eigenvalue does not rule out diagonalization. The identity matrix has the eigenvalue 1 repeated $n$ times, and it is already diagonal.`),
      ],
    },
    {
      id: "cayley-hamilton",
      title: "The Cayley-Hamilton theorem",
      courses: ["227"],
      blocks: [
        paragraph(r`Every square matrix satisfies its own characteristic equation. If $p(\lambda) = \det(\lambda I - A)$, then putting $A$ in place of $\lambda$ gives the zero matrix.`),
        theorem("Cayley-Hamilton", r`$p(A) = 0$. For a $2 \times 2$ matrix this says $A^2 - \mathrm{tr}(A)\,A + \det(A)\,I = 0$.`, [
          r`For a diagonalizable matrix, $p(A) = P\,p(D)\,P^{-1}$, and $p(D)$ is diagonal with entries $p(\lambda_i) = 0$. So $p(A) = 0$.`,
          r`For any $2 \times 2$ matrix you can check it directly: $A^2 = \begin{bmatrix} a^2 + bc & b(a + d) \\ c(a + d) & bc + d^2 \end{bmatrix}$. Subtract $(a + d)A$ and add $(ad - bc)I$. Every entry becomes 0.`,
          r`The general proof needs one more idea, for example that every matrix has a Jordan form over $\mathbb{C}$.`,
        ]),
        mistake(r`You cannot prove it by writing $\det(A - A) = \det(0) = 0$. In $\det(\lambda I - A)$ the symbol $\lambda$ is a number, and the result must be a matrix, not a number.`),
        example("An inverse from the theorem", [
          r`If $\det(A) \neq 0$, solve $A^2 - \mathrm{tr}(A)A + \det(A)I = 0$ for $I$.`,
          r`This gives $A^{-1} = \dfrac{1}{\det(A)}\left(\mathrm{tr}(A)I - A\right)$, which is the usual $2 \times 2$ formula.`,
        ]),
      ],
    },
    {
      id: "jordan-form",
      title: "Jordan form",
      courses: ["227"],
      blocks: [
        paragraph(r`Some matrices have too few eigenvectors. They cannot be made diagonal, but over $\mathbb{C}$ they can always be brought to Jordan form. This is a matrix made of blocks, with one eigenvalue along the diagonal of each block and ones just above it.`),
        formula(r`J = \begin{bmatrix} \lambda & 1 \\ 0 & \lambda \end{bmatrix}, \qquad J^k = \begin{bmatrix} \lambda^k & k\lambda^{k-1} \\ 0 & \lambda^k \end{bmatrix}`),
        paragraph(r`The missing eigenvector is replaced by a generalized eigenvector $\mathbf{w}$. It is not kept on its line, but the drift is an eigenvector: $(A - \lambda I)\mathbf{w} = \mathbf{v}$ with $(A - \lambda I)\mathbf{v} = \mathbf{0}$.`),
        theorem("Jordan form of a defective 2 × 2 matrix", r`If a $2 \times 2$ matrix $A$ has one eigenvalue $\lambda$ and only one eigenvector line, it is similar to $\begin{bmatrix} \lambda & 1 \\ 0 & \lambda \end{bmatrix}$.`, [
          r`Let $N = A - \lambda I$. The characteristic polynomial is $(x - \lambda)^2$, so Cayley-Hamilton gives $N^2 = 0$. Also $N \neq 0$, since otherwise every vector would be an eigenvector.`,
          r`Choose $\mathbf{w}$ with $N\mathbf{w} \neq \mathbf{0}$ and set $\mathbf{v} = N\mathbf{w}$. Then $N\mathbf{v} = N^2\mathbf{w} = \mathbf{0}$, so $\mathbf{v}$ is an eigenvector.`,
          r`$\mathbf{v}$ and $\mathbf{w}$ are independent. If $\mathbf{w}$ were a multiple of $\mathbf{v}$, then $N\mathbf{w}$ would be $\mathbf{0}$.`,
          r`In the basis $\mathbf{v}, \mathbf{w}$ we have $A\mathbf{v} = \lambda\mathbf{v}$ and $A\mathbf{w} = \mathbf{v} + \lambda\mathbf{w}$. These are the two columns of the block.`,
        ]),
        paragraph(r`Choose "Defective shear" in the powers lab above to see such a block in action.`),
        question(r`A matrix has the eigenvalue 5 three times and a two-dimensional eigenspace. What is its Jordan form?`, r`One block for each independent eigenvector, so two blocks. Their sizes add up to 3, so the sizes are 2 and 1.`),
      ],
    },
  ],
  references: {
    strang: ["5.1 Introduction to eigenvalues", "5.2 Diagonalization of a Matrix", "5.3 Difference Equations and Powers A^k", "5.5 Complex Matrices", "5.6 Similarity Transformations", "Appendix B The Jordan Form"],
    hefferon: ["Three.V.1 Changing Representations of Vectors", "Three.V.2 Changing Map Representations", "Five.II.1 Similarity, Definition and Examples", "Five.II.2 Diagonalizability", "Five.II.3 Eigenvalues and Eigenvectors", "Five.IV.1 Polynomials of Maps and Matrices", "Five.IV.2 Jordan Canonical Form"],
    boyd: ["9. Linear dynamical systems", "10. Matrix multiplication (matrix powers)"],
  },
  referenceNote: "The Boyd and Vandenberghe slides cover powers of a matrix, but not eigenvalues.",
};
