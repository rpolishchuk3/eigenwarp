// The Pause and Check questions for chapters 4 to 7. They work like the ones
// in js/chapters/checkpoints-one.js.

import { checkpoint } from "./blocks.js";

const r = String.raw;

export const CHECKPOINTS_TWO = {
  "vector-spaces": [
    checkpoint("axioms", r`Which set is a vector space with the usual operations?`, [
      [r`All polynomials $p$ with $p(1) = 0$`, r`Sums and multiples of such polynomials are 0 at 1 again.`],
      [r`All polynomials $p$ with $p(1) = 1$`, r`The zero polynomial is missing, and the sum of two of them has $p(1) = 2$.`],
      [r`All polynomials of degree exactly 2`, r`$x^2 + (-x^2) = 0$ is not in the set.`],
      [r`All $2 \times 2$ matrices with determinant 0`, r`$\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix} + \begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix} = I$, and $\det(I) = 1$.`],
    ]),
    checkpoint("bases", r`What is the dimension of the space of symmetric $3 \times 3$ matrices?`, [
      [r`6`, r`You choose 3 entries on the diagonal and 3 above it. The rest are copies.`],
      [r`9`, r`This counts all entries, but the ones below the diagonal are not free.`],
      [r`3`, r`This counts only the diagonal. The entries above it can be chosen too.`],
      [r`8`, r`This would be right for matrices with trace 0, which have one condition.`],
    ]),
    checkpoint("coordinates", r`Let $\mathbf{b}_1 = (1, 1)$ and $\mathbf{b}_2 = (1, -1)$. Which vector has the coordinates $[\mathbf{v}]_{\mathcal{B}} = (3, 1)$?`, [
      [r`$(4, 2)$`, r`$3(1, 1) + 1(1, -1) = (4, 2)$.`],
      [r`$(3, 1)$`, r`This reads the coordinates in the standard basis.`],
      [r`$(2, 1)$`, r`This applies $P^{-1}$. It gives the coordinates of the standard vector $(3, 1)$ instead.`],
      [r`$(2, 4)$`, r`This is $3\mathbf{b}_1 - \mathbf{b}_2$. The second coordinate is $+1$.`],
    ]),
    checkpoint("change-of-basis", r`The columns of $P$ are the vectors of a basis $\mathcal{B}$. Which matrix turns standard coordinates into $\mathcal{B}$ coordinates?`, [
      [r`$P^{-1}$`, r`$P[\mathbf{v}]_{\mathcal{B}} = \mathbf{v}$, so $[\mathbf{v}]_{\mathcal{B}} = P^{-1}\mathbf{v}$.`],
      [r`$P$`, r`$P$ goes the other way. It turns $\mathcal{B}$ coordinates into the actual vector.`],
      [r`$P^T$`, r`This works only when the basis is orthonormal, because then $P^T = P^{-1}$.`],
      [r`$P^{-1}AP$`, r`This is the matrix of a map in the basis $\mathcal{B}$. It does not translate vectors.`],
    ], { hasLab: true }),
    checkpoint("direct-sums", r`$U$ and $W$ are two different planes through the origin in $\mathbb{R}^3$. Is $\mathbb{R}^3 = U \oplus W$?`, [
      [r`No, because they share a line`, r`$\dim(U \cap W) = 2 + 2 - 3 = 1$, so vectors can be split in many ways.`],
      [r`Yes, because $U + W = \mathbb{R}^3$`, r`The sum is all of $\mathbb{R}^3$, but a direct sum also needs $U \cap W = \{\mathbf{0}\}$.`],
      [r`Yes, because $2 + 2 \geq 3$`, r`For a direct sum the dimensions must add up to exactly 3.`],
      [r`No, because $U + W$ is only a plane`, r`Two different planes together span the whole space.`],
    ]),
    checkpoint("coordinates", r`The derivative acts on the polynomials of degree at most 2. What is its nullity?`, [
      [r`1`, r`Only the constants have derivative 0, and they form a line.`],
      [r`0`, r`Constants that are not zero also have derivative 0.`],
      [r`2`, r`This is the rank. The image is spanned by $1$ and $x$.`],
      [r`3`, r`This is the dimension of the whole space.`],
    ], { isSynthesis: true }),
    checkpoint("bases", r`You have 5 vectors in a 4-dimensional space. What is certain?`, [
      [r`They are dependent`, r`Independent vectors never outnumber the vectors of a basis.`],
      [r`They span the space`, r`All 5 could lie on one line.`],
      [r`Four of them form a basis`, r`Only if the 5 vectors span the space, and they may not.`],
      [r`They are independent if no two are parallel`, r`Checking pairs is not enough. Five vectors in dimension 4 are always dependent.`],
    ], { isSynthesis: true }),
    checkpoint("direct-sums", r`$\dim V = 5$, $\dim U = 3$ and $\dim W = 4$. What is the smallest possible value of $\dim(U \cap W)$?`, [
      [r`2`, r`$\dim(U + W) \leq 5$, so $\dim(U \cap W) \geq 3 + 4 - 5 = 2$.`],
      [r`0`, r`Then $U + W$ would have dimension 7, but it lies in $V$.`],
      [r`1`, r`This is $4 - 3$. The formula is $\dim U + \dim W - \dim(U + W)$.`],
      [r`3`, r`This happens when $U$ lies inside $W$. It is the largest value.`],
    ], { isSynthesis: true }),
  ],
  orthogonality: [
    checkpoint("dot-products", r`You project $\mathbf{b}$ onto the line through $\mathbf{a}$. Then you replace $\mathbf{a}$ by $5\mathbf{a}$. What happens to the projection?`, [
      [r`It stays the same`, r`The line is the same, so its closest point is too. The factors of 5 cancel in the formula.`],
      [r`It becomes 5 times as long`, r`The numerator $\mathbf{a} \cdot \mathbf{b}$ grows, but so does the denominator $\mathbf{a} \cdot \mathbf{a}$.`],
      [r`It becomes 25 times as long`, r`Both $\mathbf{a}$'s on top grow by 5, but $\mathbf{a} \cdot \mathbf{a}$ grows by 25 and cancels this.`],
      [r`It becomes 5 times shorter`, r`Only the number in front of $\mathbf{a}$ gets smaller. The vector itself is longer.`],
    ]),
    checkpoint("gram-schmidt", r`Apply Gram-Schmidt to $\mathbf{a}_1 = (1, 1)$ and $\mathbf{a}_2 = (3, 1)$ with $\mathbf{w}_1 = \mathbf{a}_1$. What is $\mathbf{w}_2$?`, [
      [r`$(1, -1)$`, r`The projection is $\tfrac{4}{2}(1, 1) = (2, 2)$, and $(3, 1) - (2, 2) = (1, -1)$.`],
      [r`$(2, 2)$`, r`This is the projection. You still have to subtract it from $\mathbf{a}_2$.`],
      [r`$(2, 0)$`, r`This is $\mathbf{a}_2 - \mathbf{a}_1$. It is not perpendicular to $\mathbf{a}_1$.`],
      [r`$(3, -1)$`, r`Its dot product with $(1, 1)$ is 2, so it is not perpendicular.`],
    ], { hasLab: true }),
    checkpoint("projections", r`$Q$ is a $3 \times 2$ matrix with orthonormal columns. What is true?`, [
      [r`$Q^TQ = I$, but $QQ^T \neq I$`, r`$Q^TQ$ holds the dot products of the columns. $QQ^T$ projects $\mathbb{R}^3$ onto a plane.`],
      [r`$QQ^T = I$, but $Q^TQ \neq I$`, r`It is the other way around. $QQ^T$ has rank 2, so it cannot be the $3 \times 3$ identity.`],
      [r`$Q^{-1} = Q^T$`, r`Only a square matrix has an inverse.`],
      [r`Both $Q^TQ = I$ and $QQ^T = I$`, r`This holds when $Q$ is square.`],
    ]),
    checkpoint("least-squares", r`$\hat{\mathbf{x}}$ is the least squares solution of $A\mathbf{x} = \mathbf{b}$. Which vector is perpendicular to every column of $A$?`, [
      [r`$\mathbf{b} - A\hat{\mathbf{x}}$`, r`The error is perpendicular to the column space. This is what the normal equations say.`],
      [r`$A\hat{\mathbf{x}}$`, r`This is the projection of $\mathbf{b}$, so it lies in the column space.`],
      [r`$\mathbf{b}$`, r`Then the projection would be $\mathbf{0}$. In general $\mathbf{b}$ is slanted.`],
      [r`$\hat{\mathbf{x}}$`, r`It holds the unknowns and lives in the input space.`],
    ], { hasLab: true }),
    checkpoint("inner-products", r`Use $\langle f, g \rangle = \int_{-1}^{1} f(x)g(x)\,dx$. Which function is orthogonal to $x^2$?`, [
      [r`$x^3$`, r`$x^2 \cdot x^3 = x^5$ is odd, so its integral from $-1$ to $1$ is 0.`],
      [r`$1$`, r`$\int_{-1}^{1} x^2\,dx = \tfrac{2}{3}$, and this is not 0.`],
      [r`$x^4$`, r`$x^6$ is never negative, so its integral is positive.`],
      [r`$x^2$`, r`A nonzero function is never orthogonal to itself.`],
    ], { hasLab: true }),
    checkpoint("dot-products", r`$\mathbf{v}$ and $\mathbf{w}$ are nonzero vectors in $\mathbb{R}^3$ with $\mathbf{v} \cdot \mathbf{w} = 0$. What is certain?`, [
      [r`They are independent`, r`A multiple of $\mathbf{v}$ would have a nonzero dot product with $\mathbf{v}$.`],
      [r`They span $\mathbb{R}^3$`, r`Two vectors span at most a plane.`],
      [r`Both have length 1`, r`Perpendicular says nothing about length. $(2, 0, 0)$ and $(0, 5, 0)$ are an example.`],
      [r`$\mathbf{v} + \mathbf{w} = \mathbf{0}$`, r`Then $\mathbf{w} = -\mathbf{v}$, and the dot product would be $-|\mathbf{v}|^2 \neq 0$.`],
    ], { isSynthesis: true }),
    checkpoint("projections", r`$\mathbf{v}$ is perpendicular to the subspace $W$. What is $\mathrm{proj}_W(\mathbf{v})$?`, [
      [r`$\mathbf{0}$`, r`Every dot product in the formula is 0. The closest point of $W$ is the origin.`],
      [r`$\mathbf{v}$`, r`This is the answer when $\mathbf{v}$ lies in $W$.`],
      [r`It is not defined`, r`The projection exists for every vector.`],
      [r`The unit vector $\mathbf{v} / |\mathbf{v}|$`, r`This is not in $W$, and a projection always is.`],
    ], { isSynthesis: true }),
    checkpoint("least-squares", r`The columns of $A$ are dependent. How many solutions do the normal equations $A^TA\mathbf{x} = A^T\mathbf{b}$ have?`, [
      [r`Infinitely many`, r`The projection exists, so there is a solution. Adding any vector in $\mathrm{Null}(A)$ gives another.`],
      [r`None`, r`The closest point always exists, and it is $A\mathbf{x}$ for some $\mathbf{x}$.`],
      [r`Exactly one`, r`That needs independent columns.`],
      [r`Exactly one, and it solves $A\mathbf{x} = \mathbf{b}$`, r`It solves $A\mathbf{x} = \mathbf{p}$ for the projection $\mathbf{p}$, and it is not unique here.`],
    ], { isSynthesis: true }),
  ],
  eigenvalues: [
    checkpoint("eigenvalues", r`$A\begin{bmatrix} 2 \\ -1 \end{bmatrix} = \begin{bmatrix} 6 \\ -3 \end{bmatrix}$. What do you know?`, [
      [r`$(2, -1)$ is an eigenvector with $\lambda = 3$`, r`The output is 3 times the input.`],
      [r`$(2, -1)$ is an eigenvector with $\lambda = -3$`, r`$-3(2, -1) = (-6, 3)$. Both signs must match.`],
      [r`$(2, -1)$ is an eigenvector with $\lambda = \tfrac{1}{3}$`, r`$\lambda$ multiplies the input, not the output.`],
      [r`It is not an eigenvector, because $A\mathbf{v} \neq \mathbf{v}$`, r`An eigenvector may be stretched. It only has to stay on its line.`],
    ], { hasLab: true }),
    checkpoint("diagonalization", r`Which fact guarantees that a real $3 \times 3$ matrix is diagonalizable?`, [
      [r`It has three different real eigenvalues`, r`Eigenvectors for different eigenvalues are independent, so there is a basis of them.`],
      [r`It is invertible`, r`The shear $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ is invertible but not diagonalizable. The same happens in size 3.`],
      [r`All its eigenvalues are real`, r`A repeated real eigenvalue can have too few eigenvectors.`],
      [r`It is upper triangular`, r`You can read off the eigenvalues, but a shear is triangular too.`],
    ]),
    checkpoint("powers", r`$A$ has the eigenvalues 1 and 0.5. What happens to $A^k\mathbf{x}$ for large $k$, if $\mathbf{x}$ has a part along both eigenvectors?`, [
      [r`It approaches the part along $\lambda = 1$`, r`That part never changes, and the other one is halved in every step.`],
      [r`It approaches $\mathbf{0}$`, r`That happens when every $|\lambda| < 1$.`],
      [r`It grows without limit`, r`That needs some $|\lambda| > 1$, or a defective matrix.`],
      [r`It approaches $\mathbf{x}$`, r`The part along $\lambda = 0.5$ fades away, so the limit is different.`],
    ], { hasLab: true }),
    checkpoint("cayley-hamilton", r`The characteristic polynomial of $A$ is $\lambda^2 - 3\lambda + 2$. What is $A^{-1}$?`, [
      [r`$\tfrac{1}{2}(3I - A)$`, r`From $A^2 - 3A + 2I = 0$ you get $A(3I - A) = 2I$.`],
      [r`$\tfrac{1}{2}(A - 3I)$`, r`The sign is wrong. $A(A - 3I) = -2I$.`],
      [r`$3I - A$`, r`$A(3I - A) = 2I$, so you still have to divide by 2.`],
      [r`$A^2 - 3A + 2I$`, r`This is the zero matrix, by the theorem.`],
    ]),
    checkpoint("jordan-form", r`$\lambda = 4$ has algebraic multiplicity 3 and geometric multiplicity 1. What is in the Jordan form for it?`, [
      [r`One block of size 3`, r`Each block has one eigenvector line, so there is one block, and the sizes add up to 3.`],
      [r`Three blocks of size 1`, r`That needs three independent eigenvectors.`],
      [r`One block of size 2 and one of size 1`, r`Two blocks mean geometric multiplicity 2.`],
      [r`One block of size 1`, r`The number of blocks is right, but the sizes must add up to 3.`],
    ], { hasLab: true }),
    checkpoint("powers", r`A real $2 \times 2$ matrix has trace 0 and determinant 4. What are its eigenvalues?`, [
      [r`$\pm 2i$`, r`$\lambda^2 + 4 = 0$ has no real solutions.`],
      [r`$\pm 2$`, r`Their product is $-4$, but the determinant is $+4$.`],
      [r`2, twice`, r`The product is right, but the sum is 4 instead of 0.`],
      [r`0 and 4`, r`Their product is 0. These are the trace and the determinant, not the eigenvalues.`],
    ], { isSynthesis: true }),
    checkpoint("diagonalization", r`$B = P^{-1}AP$. What can be different for $A$ and $B$?`, [
      [r`The eigenvectors`, r`If $\mathbf{v}$ is an eigenvector of $A$, then $P^{-1}\mathbf{v}$ is one of $B$.`],
      [r`The eigenvalues`, r`Both have the same characteristic polynomial.`],
      [r`The determinant`, r`$\det(P^{-1})\det(A)\det(P) = \det(A)$.`],
      [r`The trace`, r`It is the sum of the eigenvalues, and these are the same.`],
    ], { isSynthesis: true }),
    checkpoint("eigenvalues", r`0 is an eigenvalue of $A$. What follows?`, [
      [r`$A$ is not invertible`, r`Some $\mathbf{v} \neq \mathbf{0}$ satisfies $A\mathbf{v} = \mathbf{0}$.`],
      [r`$A = 0$`, r`A projection has the eigenvalue 0, and it is not the zero matrix.`],
      [r`$\mathbf{0}$ is an eigenvector`, r`The eigenvalue may be 0, but an eigenvector is never $\mathbf{0}$.`],
      [r`$A$ is not diagonalizable`, r`$\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$ has the eigenvalue 0 and is already diagonal.`],
    ], { isSynthesis: true }),
    checkpoint("complex-numbers", r`What does multiplying by $2i$ do to the plane?`, [
      [r`It turns by 90° and doubles every length`, r`$2i$ has length 2 and angle 90°. Lengths multiply and angles add.`],
      [r`It doubles every length and nothing else`, r`That is multiplying by 2. The factor $i$ adds a quarter turn.`],
      [r`It moves every point 2 units up`, r`That is adding $2i$, not multiplying by it.`],
      [r`It turns by 180°`, r`That is multiplying by $i^2 = -1$. One factor $i$ gives only half of it.`],
    ]),
  ],
  svd: [
    checkpoint("spectral-theorem", r`A symmetric $2 \times 2$ matrix has the eigenvector $(1, 2)$ for $\lambda = 5$. The other eigenvalue is $-1$. Which vector is an eigenvector for it?`, [
      [r`$(2, -1)$`, r`Eigenvectors of a symmetric matrix for different eigenvalues are perpendicular, and $1 \cdot 2 + 2 \cdot (-1) = 0$.`],
      [r`$(2, 1)$`, r`Its dot product with $(1, 2)$ is 4. Swapping the entries is not enough, one sign must change.`],
      [r`$(1, -2)$`, r`Its dot product with $(1, 2)$ is $-3$, so the vectors are not perpendicular.`],
      [r`It cannot be known`, r`For a general matrix that is true. Here the symmetry fixes the direction.`],
    ], { hasLab: true }),
    checkpoint("quadratic-forms", r`What type is the form $x^2 - 4xy + y^2$?`, [
      [r`Indefinite`, r`The matrix $\begin{bmatrix} 1 & -2 \\ -2 & 1 \end{bmatrix}$ has the eigenvalues 3 and $-1$.`],
      [r`Positive definite, because both squares have positive factors`, r`The mixed term matters too. At $(1, 1)$ the form is $-2$.`],
      [r`Negative definite, because of the $-4$`, r`At $(1, 0)$ the form is 1, which is positive.`],
      [r`Semidefinite`, r`That needs determinant 0. Here it is $1 - 4 = -3$.`],
    ], { hasLab: true }),
    checkpoint("complex-inner-products", r`Which number can be an eigenvalue of a unitary matrix?`, [
      [r`$i$`, r`$|i| = 1$, and every eigenvalue of a unitary matrix has absolute value 1.`],
      [r`2`, r`Its eigenvector would become twice as long, but unitary matrices keep lengths.`],
      [r`0`, r`A unitary matrix is invertible, so 0 is not possible.`],
      [r`$1 + i$`, r`$|1 + i| = \sqrt{2}$, and this is not 1.`],
    ]),
    checkpoint("singular-values", r`$A$ is $3 \times 2$. Which sizes do the matrices in $A = U\Sigma V^T$ have in this section?`, [
      [r`$U$ is $3 \times 3$, $\Sigma$ is $3 \times 2$, $V$ is $2 \times 2$`, r`$V$ turns the input space $\mathbb{R}^2$, $U$ turns the output space $\mathbb{R}^3$, and $\Sigma$ has the shape of $A$.`],
      [r`$U$ is $2 \times 2$, $\Sigma$ is $3 \times 2$, $V$ is $3 \times 3$`, r`Then the products do not fit. $V^T$ acts first, on vectors with 2 entries.`],
      [r`$U$ is $3 \times 3$, $\Sigma$ is $3 \times 3$, $V$ is $2 \times 2$`, r`$\Sigma$ has to take 2 numbers in and give 3 out.`],
      [r`All three are $3 \times 2$`, r`$U$ and $V$ are orthogonal here, so they are square.`],
    ], { hasLab: true }),
    checkpoint("singular-values", r`A symmetric matrix has the eigenvalues 3 and $-5$. What are its singular values?`, [
      [r`5 and 3`, r`For a symmetric matrix they are the absolute values of the eigenvalues, the largest first.`],
      [r`3 and $-5$`, r`Singular values are never negative.`],
      [r`25 and 9`, r`These are the eigenvalues of $A^TA$. Take the square roots.`],
      [r`Only 3, because $-5$ is negative`, r`A $2 \times 2$ matrix has two singular values. The sign goes into $U$ or $V$.`],
    ], { isSynthesis: true }),
    checkpoint("quadratic-forms", r`$A$ is symmetric and positive definite. Which statement can be false?`, [
      [r`Every entry of $A$ is positive`, r`$\begin{bmatrix} 2 & -1 \\ -1 & 2 \end{bmatrix}$ has the eigenvalues 1 and 3, but negative entries.`],
      [r`$\det(A) > 0$`, r`It is the product of the eigenvalues, and all of them are positive.`],
      [r`Every diagonal entry is positive`, r`$a_{ii} = \mathbf{e}_i^TA\mathbf{e}_i > 0$.`],
      [r`Every eigenvalue is positive`, r`For a symmetric matrix this is the same as positive definite.`],
    ], { isSynthesis: true }),
    checkpoint("spectral-theorem", r`$A = QDQ^T$ with $Q$ orthogonal. What is $A^2$?`, [
      [r`$QD^2Q^T$`, r`The middle factor $Q^TQ$ is $I$, so $QDQ^TQDQ^T = QD^2Q^T$.`],
      [r`$Q^2D^2(Q^T)^2$`, r`You cannot reorder the factors, because matrices do not commute in general.`],
      [r`$D^2$`, r`$Q$ and $Q^T$ on the outside do not cancel each other.`],
      [r`$QDQ^T$`, r`This is $A$ again. It is $A^2$ only for a projection.`],
    ], { isSynthesis: true }),
  ],
};
