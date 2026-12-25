import { example, formula, lab, mistake, paragraph, question, theorem } from "./blocks.js";

const r = String.raw;

export const SVD = {
  slug: "svd",
  part: 2,
  title: "Symmetric operators, quadratic forms and the SVD",
  hook: r`Symmetry guarantees perpendicular eigenvectors, and the SVD carries that clean geometry to every rectangular matrix.`,
  facts: ["Spectral theorem", "Principal axes and definiteness", "Hermitian and unitary operators", "A = UΣVᵀ"],
  sections: [
    {
      id: "spectral-theorem",
      title: "The spectral theorem",
      courses: ["126", "225", "227"],
      uses: ["eigenvalues/diagonalization", "orthogonality/gram-schmidt"],
      blocks: [
        paragraph(r`Symmetric matrices, with $A = A^T$, are the best behaved matrices there are. All their eigenvalues are real, and there is always a full set of perpendicular eigenvectors.`),
        lab("spectral"),
        theorem("Spectral theorem", r`A real matrix $A$ is symmetric exactly when $A = QDQ^T$ with $Q$ orthogonal and $D$ diagonal.`, [
          r`One direction is short: $(QDQ^T)^T = QD^TQ^T = QDQ^T$, so such a matrix is symmetric.`,
          r`For the other direction, first note that the eigenvalues are real. If $A\mathbf{v} = \lambda\mathbf{v}$ with $\mathbf{v}$ complex, then $\overline{\mathbf{v}}^TA\mathbf{v} = \lambda\overline{\mathbf{v}}^T\mathbf{v}$. The left side equals its own conjugate, because $A$ is real and symmetric. Since $\overline{\mathbf{v}}^T\mathbf{v} > 0$, $\lambda$ is real.`,
          r`So there is a real unit eigenvector $\mathbf{q}_1$. If $\mathbf{x}$ is perpendicular to $\mathbf{q}_1$, then $(A\mathbf{x}) \cdot \mathbf{q}_1 = \mathbf{x} \cdot (A\mathbf{q}_1) = \lambda_1(\mathbf{x} \cdot \mathbf{q}_1) = 0$. So $A$ maps the vectors perpendicular to $\mathbf{q}_1$ to vectors that are also perpendicular to it.`,
          r`On that smaller space $A$ is still symmetric. Repeat the argument until you have $n$ orthonormal eigenvectors, and use them as the columns of $Q$.`,
        ]),
        example("Orthogonal diagonalization in practice", [
          r`Let $A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$. The eigenvectors $(1, 1)$ and $(1, -1)$ belong to 3 and 1, and they are perpendicular.`,
          r`Divide each by its length $\sqrt{2}$ to get $Q = \dfrac{1}{\sqrt{2}}\begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}$.`,
          r`Then $A = Q\begin{bmatrix} 3 & 0 \\ 0 & 1 \end{bmatrix}Q^T$, and no inverse has to be computed.`,
        ]),
        mistake(r`If an eigenvalue is repeated, the eigenvectors you find by hand may not be perpendicular. Use Gram-Schmidt inside that eigenspace.`),
      ],
    },
    {
      id: "quadratic-forms",
      title: "Quadratic forms and definiteness",
      courses: ["225"],
      uses: ["svd/spectral-theorem"],
      blocks: [
        paragraph(r`A quadratic form is a function such as $2x^2 + xy + y^2$, where every term has degree 2. Each one can be written as $q(\mathbf{x}) = \mathbf{x}^TA\mathbf{x}$ with a symmetric $A$. The mixed term is shared equally between the two entries off the diagonal.`),
        formula(r`ax^2 + 2bxy + cy^2 = \begin{bmatrix} x & y \end{bmatrix}\begin{bmatrix} a & b \\ b & c \end{bmatrix}\begin{bmatrix} x \\ y \end{bmatrix}`),
        lab("quadratic-form"),
        theorem("Principal axes", r`With $A = QDQ^T$ and $\mathbf{x} = Q\mathbf{y}$, the form becomes $q = \lambda_1y_1^2 + \cdots + \lambda_ny_n^2$, without mixed terms.`, [
          r`$\mathbf{x}^TA\mathbf{x} = (Q\mathbf{y})^T(QDQ^T)(Q\mathbf{y}) = \mathbf{y}^T(Q^TQ)D(Q^TQ)\mathbf{y} = \mathbf{y}^TD\mathbf{y}$.`,
        ]),
        paragraph(r`So the signs of the eigenvalues decide everything. If all are positive, the form is positive definite and its graph is a bowl. Mixed signs give a saddle. This is the second derivative test from multivariable calculus.`),
        mistake(r`In $\mathbf{x}^TA\mathbf{x}$ the off-diagonal entry is half the factor of $xy$. For $x^2 + 6xy$ it is 3, not 6.`),
      ],
    },
    {
      id: "complex-inner-products",
      title: "Hermitian and unitary operators",
      courses: ["227"],
      uses: ["eigenvalues/complex-numbers", "svd/spectral-theorem"],
      blocks: [
        paragraph(r`In $\mathbb{C}^n$ the usual dot product fails: $(1, i) \cdot (1, i) = 1 - 1 = 0$, although the vector is not zero. The fix is to conjugate one side: $\langle \mathbf{u}, \mathbf{v} \rangle = \overline{u_1}v_1 + \cdots + \overline{u_n}v_n$. Some books conjugate the second vector instead.`),
        paragraph(r`The transpose is replaced by the conjugate transpose $A^* = \overline{A}^T$. A matrix with $A^* = A$ is Hermitian, the complex version of symmetric. A square matrix with $U^*U = I$ is unitary, the complex version of orthogonal.`),
        theorem("Eigenvalues of Hermitian and unitary matrices", r`The eigenvalues of a Hermitian matrix are real. The eigenvalues of a unitary matrix satisfy $|\lambda| = 1$.`, [
          r`Let $A^* = A$ and $A\mathbf{v} = \lambda\mathbf{v}$. Then $\lambda\langle \mathbf{v}, \mathbf{v} \rangle = \langle \mathbf{v}, A\mathbf{v} \rangle = \langle A\mathbf{v}, \mathbf{v} \rangle = \overline{\lambda}\langle \mathbf{v}, \mathbf{v} \rangle$, so $\lambda = \overline{\lambda}$.`,
          r`Let $U^*U = I$ and $U\mathbf{v} = \lambda\mathbf{v}$. Then $\langle \mathbf{v}, \mathbf{v} \rangle = \langle U\mathbf{v}, U\mathbf{v} \rangle = |\lambda|^2\langle \mathbf{v}, \mathbf{v} \rangle$, so $|\lambda| = 1$.`,
        ]),
        question(r`Is $\begin{bmatrix} 1 & i \\ i & 1 \end{bmatrix}$ Hermitian?`, r`No. It is symmetric, but its conjugate transpose has $-i$ off the diagonal. $\begin{bmatrix} 1 & i \\ -i & 1 \end{bmatrix}$ is Hermitian.`),
      ],
    },
    {
      id: "singular-values",
      title: "The singular value decomposition",
      courses: ["227"],
      uses: ["svd/spectral-theorem"],
      blocks: [
        paragraph(r`Most matrices are not symmetric, and many are not even square. The SVD works for all of them. It says that every matrix is a turn, then a stretch along perpendicular axes, then another turn. A turn may include a reflection.`),
        lab("svd"),
        theorem("Singular value decomposition", r`Every real $m \times n$ matrix can be written as $A = U\Sigma V^T$. Here $U$ and $V$ are orthogonal, and $\Sigma$ is an $m \times n$ matrix with $\sigma_1 \geq \sigma_2 \geq \cdots \geq 0$ on its diagonal and zeros elsewhere.`, [
          r`$A^TA$ is symmetric, so it has orthonormal eigenvectors $\mathbf{v}_1, \dots, \mathbf{v}_n$. Its eigenvalues are not negative, because $\lambda_i = \mathbf{v}_i^TA^TA\mathbf{v}_i = |A\mathbf{v}_i|^2$. Order them from large to small and set $\sigma_i = \sqrt{\lambda_i}$.`,
          r`For $\sigma_i > 0$ set $\mathbf{u}_i = A\mathbf{v}_i / \sigma_i$. These are orthonormal: $\mathbf{u}_i \cdot \mathbf{u}_j = \mathbf{v}_i^TA^TA\mathbf{v}_j / (\sigma_i\sigma_j) = \sigma_j^2(\mathbf{v}_i \cdot \mathbf{v}_j) / (\sigma_i\sigma_j)$, which is 0 for $i \neq j$ and 1 for $i = j$.`,
          r`Add vectors to complete $\mathbf{u}_1, \mathbf{u}_2, \dots$ to an orthonormal basis of $\mathbb{R}^m$. Then $A\mathbf{v}_i = \sigma_i\mathbf{u}_i$ for every $i$ up to $\min(m, n)$, and $A\mathbf{v}_i = \mathbf{0}$ for any others. Together this says $AV = U\Sigma$, and so $A = U\Sigma V^T$.`,
        ]),
        paragraph(r`For a $3 \times 2$ matrix, $V$ acts in the plane and $U$ acts in space. The unit circle becomes an ellipse that floats in $\mathbb{R}^3$. An eigenvector would make no sense here, because $\mathbf{v}$ and $A\mathbf{v}$ live in different spaces.`),
        paragraph(r`The number of nonzero singular values is the rank. Keeping only the largest ones gives the best approximation of a given rank, which is used to compress images and clean up data.`),
        mistake(r`Singular values are not the absolute values of the eigenvalues, except for special matrices such as symmetric ones. The shear $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ has only the eigenvalue 1, but its singular values are about 1.62 and 0.62.`),
        paragraph(r`Singular values also tell you when rounding is dangerous. For some matrices this hardly matters. For others, a tiny change in $\mathbf{b}$ causes a huge change in the solution of $A\mathbf{x} = \mathbf{b}$. The condition number $\sigma_1 / \sigma_n$ of an invertible matrix measures the danger.`),
        example("A nearly singular system", [
          r`Take $x + y = 2$ and $x + 1.001y = 2$. The solution is $x = 2$, $y = 0$.`,
          r`Change the last 2 to 2.001. Now the solution is $x = 1$, $y = 1$.`,
          r`A change of 0.001 in the data moved each unknown by 1. The two lines are almost parallel.`,
        ]),
        mistake(r`A small determinant does not mean that a matrix is badly conditioned. $0.001\,I$ has a tiny determinant, but its condition number is 1, the best possible.`),
      ],
    },
  ],
  references: {
    strang: ["5.5 Complex Matrices", "5.6 Similarity Transformations", "6.1 Minima, Maxima, and Saddle Points", "6.2 Tests for Positive Definiteness", "6.3 Singular Value Decomposition", "7.2 Matrix Norm and Condition Number"],
    hefferon: ["Five.I.2 Complex Representations", "One, Topic: Accuracy of Computations"],
    boyd: [],
  },
  referenceNote: "This chapter mostly follows topics from Strang. Hefferon does not cover the spectral theorem or the SVD, and the Boyd and Vandenberghe slides cover neither.",
};
