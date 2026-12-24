// True or false questions about typical exam traps, and proofs whose steps
// have to be put in order. Each entry names the chapter section it tests.

const r = String.raw;

export const STATEMENTS = [
  // Chapter 1
  { place: ["systems", "vectors"], text: r`If no two of three vectors in $\mathbb{R}^3$ are parallel, the three vectors are independent.`, isTrue: false, why: r`$(1, 0, 0)$, $(0, 1, 0)$ and $(1, 1, 0)$ are dependent, because the third is the sum of the others.` },
  { place: ["systems", "vectors"], text: r`Four vectors in $\mathbb{R}^3$ are always dependent.`, isTrue: true, why: r`The system $x_1\mathbf{v}_1 + \cdots + x_4\mathbf{v}_4 = \mathbf{0}$ has 4 unknowns and 3 equations, so it has a free variable.` },
  { place: ["systems", "two-pictures"], text: r`If $A\mathbf{x} = \mathbf{b}$ has a solution, then $\mathbf{b}$ is a combination of the columns of $A$.`, isTrue: true, why: r`$A\mathbf{x} = x_1\mathbf{a}_1 + \cdots + x_n\mathbf{a}_n$, so a solution lists the amounts.` },
  { place: ["systems", "row-reduction"], text: r`A row of zeros in the reduced augmented matrix means that there are infinitely many solutions.`, isTrue: false, why: r`It only means that one equation was redundant. The system $x = 1$, $2x = 2$ has a zero row and exactly one solution.` },
  { place: ["systems", "row-reduction"], text: r`A system of real linear equations can have exactly two solutions.`, isTrue: false, why: r`If $\mathbf{x}$ and $\mathbf{y}$ are solutions, so is every point of the line through them.` },
  { place: ["systems", "solution-sets"], text: r`If $A\mathbf{x} = \mathbf{0}$ has only the zero solution, then $A\mathbf{x} = \mathbf{b}$ has at most one solution for every $\mathbf{b}$.`, isTrue: true, why: r`Two solutions would differ by a solution of $A\mathbf{x} = \mathbf{0}$, so they are equal.` },
  { place: ["systems", "lines-and-planes"], text: r`$\mathbf{u} \times \mathbf{v} = \mathbf{v} \times \mathbf{u}$ for all $\mathbf{u}, \mathbf{v}$ in $\mathbb{R}^3$.`, isTrue: false, why: r`Swapping the order changes the sign: $\mathbf{e}_1 \times \mathbf{e}_2 = \mathbf{e}_3$, but $\mathbf{e}_2 \times \mathbf{e}_1 = -\mathbf{e}_3$.` },

  // Chapter 2
  { place: ["transformations", "linear-maps"], text: r`$T(x, y) = (x + 1, y)$ is a linear map.`, isTrue: false, why: r`$T(0, 0) = (1, 0)$, but a linear map sends $\mathbf{0}$ to $\mathbf{0}$.` },
  { place: ["transformations", "composition"], text: r`If $AB = AC$ and $A \neq 0$, then $B = C$.`, isTrue: false, why: r`Take $A = \begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$, $B = I$ and $C = A$. Then $AB = AC = A$. You may only cancel an invertible $A$.` },
  { place: ["transformations", "composition"], text: r`If $AB = 0$, then $A = 0$ or $B = 0$.`, isTrue: false, why: r`$A = \begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix}$ satisfies $A \cdot A = 0$, but it is not 0.` },
  { place: ["transformations", "inverses"], text: r`If $A$ and $B$ are invertible $n \times n$ matrices, then $(AB)^{-1} = A^{-1}B^{-1}$.`, isTrue: false, why: r`The order is reversed: $(AB)^{-1} = B^{-1}A^{-1}$. What was done last is undone first.` },
  { place: ["transformations", "inverses"], text: r`If the columns of a square matrix are independent, its rows are independent too.`, isTrue: true, why: r`Independent columns mean that $A$ is invertible. Then $A^T$ is invertible, so the rows are independent.` },
  { place: ["transformations", "inverses"], text: r`If $A$ and $B$ are invertible, then $A + B$ is invertible.`, isTrue: false, why: r`Take $B = -A$. Then $A + B = 0$.` },
  { place: ["transformations", "four-subspaces"], text: r`A plane in $\mathbb{R}^3$ that does not contain the origin is a subspace.`, isTrue: false, why: r`A subspace contains $\mathbf{0}$, because it contains $0\mathbf{v}$ for each of its vectors.` },
  { place: ["transformations", "rank-nullity"], text: r`A $3 \times 5$ matrix can have nullity 1.`, isTrue: false, why: r`The rank is at most 3, so the nullity is at least $5 - 3 = 2$.` },
  { place: ["transformations", "rank-nullity"], text: r`$A$ and $A^T$ always have the same rank.`, isTrue: true, why: r`The rank counts pivots, and each pivot marks one independent row and one independent column.` },

  // Chapter 3
  { place: ["determinants", "signed-area"], text: r`If $\det(A) = 0$, then $A = 0$.`, isTrue: false, why: r`$\begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$ has determinant 0. The columns only have to be dependent.` },
  { place: ["determinants", "row-operations"], text: r`$\det(3A) = 3\det(A)$ for every $2 \times 2$ matrix $A$.`, isTrue: false, why: r`Both rows are scaled, so $\det(3A) = 9\det(A)$.` },
  { place: ["determinants", "row-operations"], text: r`Adding twice row 1 to row 3 does not change the determinant.`, isTrue: true, why: r`Adding a multiple of one row to another never changes it.` },
  { place: ["determinants", "multiplicativity"], text: r`$\det(A + B) = \det(A) + \det(B)$ for all square matrices of the same size.`, isTrue: false, why: r`With $A = B = I$ in the plane, the left side is 4 and the right side is 2.` },
  { place: ["determinants", "multiplicativity"], text: r`$\det(AB) = \det(BA)$, even when $AB \neq BA$.`, isTrue: true, why: r`Both equal $\det(A)\det(B)$.` },
  { place: ["determinants", "multiplicativity"], text: r`If $A^2 = I$, then $\det(A) = 1$.`, isTrue: false, why: r`$\det(A)^2 = 1$ also allows $-1$. A reflection is an example.` },
  { place: ["determinants", "permutations"], text: r`Every permutation of $1, \dots, n$ is a product of swaps, and the number of swaps is always the same.`, isTrue: false, why: r`You can always add a swap and undo it. Only the parity of the number is fixed.` },

  // Chapter 4
  { place: ["vector-spaces", "axioms"], text: r`The polynomials of degree exactly 3 form a vector space.`, isTrue: false, why: r`$x^3 + (-x^3) = 0$ does not have degree 3. The set is not closed under addition.` },
  { place: ["vector-spaces", "axioms"], text: r`The integers are a field.`, isTrue: false, why: r`2 has no multiplicative inverse in the integers.` },
  { place: ["vector-spaces", "bases"], text: r`Any 4 independent vectors in a 4-dimensional space form a basis.`, isTrue: true, why: r`If they did not span, you could add a vector and get 5 independent vectors, which is impossible in dimension 4.` },
  { place: ["vector-spaces", "bases"], text: r`The symmetric $2 \times 2$ matrices have dimension 4.`, isTrue: false, why: r`The two entries off the diagonal are equal, so only 3 numbers are free.` },
  { place: ["vector-spaces", "coordinates"], text: r`The derivative is a linear map on the polynomials of degree at most 2, and its rank is 2.`, isTrue: true, why: r`Its image is spanned by $1$ and $2x$. The constants form the null space.` },
  { place: ["vector-spaces", "change-of-basis"], text: r`If the columns of $P$ are the new basis vectors, then $[\mathbf{v}]_{\mathcal{B}} = P\mathbf{v}$.`, isTrue: false, why: r`$P$ turns $\mathcal{B}$ coordinates into standard ones, so $[\mathbf{v}]_{\mathcal{B}} = P^{-1}\mathbf{v}$.` },
  { place: ["vector-spaces", "direct-sums"], text: r`If $V = U + W$ and $U \cap W$ contains only $\mathbf{0}$, every vector is $\mathbf{u} + \mathbf{w}$ in exactly one way.`, isTrue: true, why: r`Two ways would give $\mathbf{u} - \mathbf{u}' = \mathbf{w}' - \mathbf{w}$ in both subspaces, so both sides are $\mathbf{0}$.` },
  { place: ["vector-spaces", "direct-sums"], text: r`The union of two subspaces is always a subspace.`, isTrue: false, why: r`The union of the two axes in $\mathbb{R}^2$ contains $(1, 0)$ and $(0, 1)$, but not their sum.` },

  // Chapter 5
  { place: ["orthogonality", "dot-products"], text: r`Nonzero vectors that are orthogonal to each other are independent.`, isTrue: true, why: r`Take the dot product of a relation with one of the vectors. Only its own term is left, so its factor is 0.` },
  { place: ["orthogonality", "dot-products"], text: r`If $\mathbf{u} \cdot \mathbf{v} = \mathbf{u} \cdot \mathbf{w}$ and $\mathbf{u} \neq \mathbf{0}$, then $\mathbf{v} = \mathbf{w}$.`, isTrue: false, why: r`It only says that $\mathbf{v} - \mathbf{w}$ is perpendicular to $\mathbf{u}$.` },
  { place: ["orthogonality", "gram-schmidt"], text: r`Gram-Schmidt can change the span of the vectors.`, isTrue: false, why: r`Each step only subtracts multiples of earlier vectors, so the span stays the same after every step.` },
  { place: ["orthogonality", "projections"], text: r`A square matrix with perpendicular columns is an orthogonal matrix.`, isTrue: false, why: r`The columns must also have length 1. $2I$ has perpendicular columns, but $(2I)^T(2I) = 4I$.` },
  { place: ["orthogonality", "projections"], text: r`Projecting a vector onto $W$ twice gives the same result as projecting once.`, isTrue: true, why: r`After the first projection the vector is already in $W$, and it is its own closest point.` },
  { place: ["orthogonality", "least-squares"], text: r`The least squares solution $\hat{\mathbf{x}}$ always satisfies $A\hat{\mathbf{x}} = \mathbf{b}$.`, isTrue: false, why: r`It satisfies $A\hat{\mathbf{x}} = \mathbf{p}$, where $\mathbf{p}$ is the projection of $\mathbf{b}$ onto the column space.` },
  { place: ["orthogonality", "inner-products"], text: r`$1$ and $x$ are orthogonal for $\langle f, g \rangle = \int_0^1 f(x)g(x)\,dx$.`, isTrue: false, why: r`The integral is $\tfrac{1}{2}$. They are orthogonal on $[-1, 1]$, so the interval matters.` },

  // Chapter 6
  { place: ["eigenvalues", "eigenvalues"], text: r`If 0 is an eigenvalue of $A$, then $A$ is not invertible.`, isTrue: true, why: r`Then $A\mathbf{v} = 0\mathbf{v} = \mathbf{0}$ for some $\mathbf{v} \neq \mathbf{0}$.` },
  { place: ["eigenvalues", "eigenvalues"], text: r`Row operations do not change the eigenvalues of a matrix.`, isTrue: false, why: r`Doubling a row of $I$ gives the eigenvalue 2. Row operations keep the solutions of $A\mathbf{x} = \mathbf{0}$, not the eigenvalues.` },
  { place: ["eigenvalues", "eigenvalues"], text: r`The sum of two eigenvectors of $A$ is always an eigenvector of $A$.`, isTrue: false, why: r`For different eigenvalues it is not. With $A = \begin{bmatrix} 1 & 0 \\ 0 & 2 \end{bmatrix}$, $(1, 1)$ goes to $(1, 2)$.` },
  { place: ["eigenvalues", "diagonalization"], text: r`Every invertible matrix is diagonalizable.`, isTrue: false, why: r`The shear $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ is invertible but has only one eigenvector line.` },
  { place: ["eigenvalues", "diagonalization"], text: r`Similar matrices have the same eigenvalues.`, isTrue: true, why: r`$\det(P^{-1}AP - \lambda I) = \det(P^{-1}(A - \lambda I)P) = \det(A - \lambda I)$.` },
  { place: ["eigenvalues", "diagonalization"], text: r`An $n \times n$ matrix with fewer than $n$ different eigenvalues is never diagonalizable.`, isTrue: false, why: r`$I$ has only the eigenvalue 1 and is already diagonal.` },
  { place: ["eigenvalues", "powers"], text: r`A real $3 \times 3$ matrix always has at least one real eigenvalue.`, isTrue: true, why: r`Its characteristic polynomial has degree 3, and complex roots come in pairs. So at least one root is real.` },
  { place: ["eigenvalues", "cayley-hamilton"], text: r`If the characteristic polynomial of $A$ is $\lambda^2 - 5\lambda + 6$, then $A^2 = 5A - 6I$.`, isTrue: true, why: r`This is Cayley-Hamilton: $A^2 - 5A + 6I = 0$.` },
  { place: ["eigenvalues", "jordan-form"], text: r`The number of Jordan blocks for $\lambda$ is the algebraic multiplicity of $\lambda$.`, isTrue: false, why: r`It is the geometric multiplicity, which is the dimension of the eigenspace. The sizes of the blocks add up to the algebraic one.` },

  // Chapter 7
  { place: ["svd", "spectral-theorem"], text: r`Every real symmetric matrix is diagonalizable, even if eigenvalues repeat.`, isTrue: true, why: r`The spectral theorem gives a full set of orthonormal eigenvectors.` },
  { place: ["svd", "spectral-theorem"], text: r`Any two eigenvectors of a symmetric matrix are perpendicular.`, isTrue: false, why: r`This holds for different eigenvalues. For $I$, $(1, 0)$ and $(1, 1)$ are both eigenvectors.` },
  { place: ["svd", "quadratic-forms"], text: r`A symmetric matrix with only positive entries is positive definite.`, isTrue: false, why: r`$\begin{bmatrix} 1 & 2 \\ 2 & 1 \end{bmatrix}$ has the eigenvalues 3 and $-1$.` },
  { place: ["svd", "complex-inner-products"], text: r`The eigenvalues of a unitary matrix are real.`, isTrue: false, why: r`They satisfy $|\lambda| = 1$, but they can be complex. $iI$ is unitary with the eigenvalue $i$.` },
  { place: ["svd", "singular-values"], text: r`The rank of $A$ is the number of nonzero singular values.`, isTrue: true, why: r`$U$ and $V$ are invertible, so $A$ has the same rank as $\Sigma$.` },
  { place: ["svd", "singular-values"], text: r`The singular values of $A$ are the absolute values of its eigenvalues.`, isTrue: false, why: r`This is true for symmetric matrices. The shear $\begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$ has the eigenvalue 1, but singular values of about 1.62 and 0.62.` },
];

// The steps are listed in the only order in which each one follows from the
// ones before it.
export const PROOFS = [
  {
    place: ["transformations", "rank-nullity"],
    claim: r`If $A\mathbf{x} = \mathbf{0}$ has only the zero solution, then $A\mathbf{x} = \mathbf{b}$ has at most one solution.`,
    steps: [
      r`Let $\mathbf{x}$ and $\mathbf{y}$ be solutions, so $A\mathbf{x} = \mathbf{b}$ and $A\mathbf{y} = \mathbf{b}$.`,
      r`Subtracting the two equations gives $A\mathbf{x} - A\mathbf{y} = \mathbf{0}$.`,
      r`By linearity this is $A(\mathbf{x} - \mathbf{y}) = \mathbf{0}$.`,
      r`By assumption $\mathbf{x} - \mathbf{y} = \mathbf{0}$, so $\mathbf{x} = \mathbf{y}$.`,
    ],
  },
  {
    place: ["determinants", "multiplicativity"],
    claim: r`If $A$ is invertible, then $\det(A^{-1}) = \dfrac{1}{\det(A)}$.`,
    steps: [
      r`Since $A$ is invertible, $AA^{-1} = I$.`,
      r`Take determinants of both sides: $\det(AA^{-1}) = \det(I) = 1$.`,
      r`Determinants multiply, so $\det(A)\det(A^{-1}) = 1$.`,
      r`So $\det(A) \neq 0$, and dividing by it gives the claim.`,
    ],
  },
  {
    place: ["vector-spaces", "axioms"],
    claim: r`$0\mathbf{v} = \mathbf{0}$ for every vector $\mathbf{v}$ in a vector space.`,
    steps: [
      r`In the field, $0 = 0 + 0$, so $0\mathbf{v} = (0 + 0)\mathbf{v}$.`,
      r`By the distributive rule, $0\mathbf{v} = 0\mathbf{v} + 0\mathbf{v}$.`,
      r`Add $-(0\mathbf{v})$ to both sides of this equation.`,
      r`The left side becomes $\mathbf{0}$ and the right side becomes $0\mathbf{v}$, so $\mathbf{0} = 0\mathbf{v}$.`,
    ],
  },
  {
    place: ["vector-spaces", "coordinates"],
    claim: r`Let $T$ be linear with $\ker T = \{\mathbf{0}\}$. If $\mathbf{v}_1, \dots, \mathbf{v}_k$ are independent, so are $T(\mathbf{v}_1), \dots, T(\mathbf{v}_k)$.`,
    steps: [
      r`Suppose $c_1T(\mathbf{v}_1) + \cdots + c_kT(\mathbf{v}_k) = \mathbf{0}$.`,
      r`Since $T$ is linear, $T(c_1\mathbf{v}_1 + \cdots + c_k\mathbf{v}_k) = \mathbf{0}$.`,
      r`So $c_1\mathbf{v}_1 + \cdots + c_k\mathbf{v}_k$ is in $\ker T$, and it must be $\mathbf{0}$.`,
      r`The $\mathbf{v}_i$ are independent, so $c_1 = \cdots = c_k = 0$.`,
    ],
  },
  {
    place: ["vector-spaces", "direct-sums"],
    claim: r`If $U \cap W$ contains only $\mathbf{0}$, a vector can be written as $\mathbf{u} + \mathbf{w}$ in at most one way.`,
    steps: [
      r`Suppose $\mathbf{u} + \mathbf{w} = \mathbf{u}' + \mathbf{w}'$ with $\mathbf{u}, \mathbf{u}'$ in $U$ and $\mathbf{w}, \mathbf{w}'$ in $W$.`,
      r`Move terms to get $\mathbf{u} - \mathbf{u}' = \mathbf{w}' - \mathbf{w}$.`,
      r`The left side is in $U$ and the right side is in $W$, so this vector is in $U \cap W$.`,
      r`So it is $\mathbf{0}$, which means $\mathbf{u} = \mathbf{u}'$ and $\mathbf{w} = \mathbf{w}'$.`,
    ],
  },
  {
    place: ["orthogonality", "dot-products"],
    claim: r`Nonzero orthogonal vectors $\mathbf{v}_1, \dots, \mathbf{v}_k$ are independent.`,
    steps: [
      r`Suppose $c_1\mathbf{v}_1 + \cdots + c_k\mathbf{v}_k = \mathbf{0}$, and choose any $i$.`,
      r`Take the dot product of both sides with $\mathbf{v}_i$.`,
      r`All terms with $j \neq i$ vanish, because $\mathbf{v}_j \cdot \mathbf{v}_i = 0$. This leaves $c_i(\mathbf{v}_i \cdot \mathbf{v}_i) = 0$.`,
      r`Since $\mathbf{v}_i \neq \mathbf{0}$, $\mathbf{v}_i \cdot \mathbf{v}_i > 0$, so $c_i = 0$.`,
      r`This works for every $i$, so all factors are 0.`,
    ],
  },
  {
    place: ["orthogonality", "least-squares"],
    claim: r`If the columns of $A$ are independent, then $A^TA$ is invertible.`,
    steps: [
      r`Suppose $A^TA\mathbf{x} = \mathbf{0}$.`,
      r`Multiply by $\mathbf{x}^T$ from the left: $\mathbf{x}^TA^TA\mathbf{x} = 0$.`,
      r`This is $|A\mathbf{x}|^2 = 0$, so $A\mathbf{x} = \mathbf{0}$.`,
      r`The columns of $A$ are independent, so $\mathbf{x} = \mathbf{0}$.`,
      r`So the square matrix $A^TA$ has a trivial null space, and it is invertible.`,
    ],
  },
  {
    place: ["eigenvalues", "diagonalization"],
    claim: r`Eigenvectors $\mathbf{v}_1, \mathbf{v}_2$ for different eigenvalues $\lambda_1 \neq \lambda_2$ are independent.`,
    steps: [
      r`Suppose $c_1\mathbf{v}_1 + c_2\mathbf{v}_2 = \mathbf{0}$. Call this equation (1).`,
      r`Apply $A$ to equation (1): $c_1\lambda_1\mathbf{v}_1 + c_2\lambda_2\mathbf{v}_2 = \mathbf{0}$.`,
      r`Subtract $\lambda_2$ times equation (1) from this result: $c_1(\lambda_1 - \lambda_2)\mathbf{v}_1 = \mathbf{0}$.`,
      r`Since $\lambda_1 \neq \lambda_2$ and $\mathbf{v}_1 \neq \mathbf{0}$, $c_1 = 0$.`,
      r`Now equation (1) says $c_2\mathbf{v}_2 = \mathbf{0}$, so $c_2 = 0$ as well.`,
    ],
  },
  {
    place: ["eigenvalues", "eigenvalues"],
    claim: r`If $A$ is invertible and $A\mathbf{v} = \lambda\mathbf{v}$ with $\mathbf{v} \neq \mathbf{0}$, then $\mathbf{v}$ is an eigenvector of $A^{-1}$ for $\dfrac{1}{\lambda}$.`,
    steps: [
      r`If $\lambda$ were 0, then $A\mathbf{v} = \mathbf{0}$ with $\mathbf{v} \neq \mathbf{0}$, which is impossible for an invertible $A$. So $\lambda \neq 0$.`,
      r`Multiply $A\mathbf{v} = \lambda\mathbf{v}$ by $A^{-1}$ from the left: $\mathbf{v} = \lambda A^{-1}\mathbf{v}$.`,
      r`Divide by $\lambda$, which is allowed by the first step: $A^{-1}\mathbf{v} = \dfrac{1}{\lambda}\mathbf{v}$.`,
      r`Since $\mathbf{v} \neq \mathbf{0}$, this says that $\mathbf{v}$ is an eigenvector of $A^{-1}$.`,
    ],
  },
  {
    place: ["svd", "spectral-theorem"],
    claim: r`Let $A$ be symmetric. Eigenvectors $\mathbf{u}, \mathbf{v}$ for different eigenvalues $\lambda \neq \mu$ are perpendicular.`,
    steps: [
      r`Start from $\lambda(\mathbf{u} \cdot \mathbf{v}) = (A\mathbf{u}) \cdot \mathbf{v}$, because $A\mathbf{u} = \lambda\mathbf{u}$.`,
      r`Since $A^T = A$, $(A\mathbf{u}) \cdot \mathbf{v} = \mathbf{u} \cdot (A\mathbf{v})$.`,
      r`Since $A\mathbf{v} = \mu\mathbf{v}$, the last expression is $\mu(\mathbf{u} \cdot \mathbf{v})$.`,
      r`Comparing the start and the end gives $(\lambda - \mu)(\mathbf{u} \cdot \mathbf{v}) = 0$.`,
      r`Since $\lambda \neq \mu$, $\mathbf{u} \cdot \mathbf{v} = 0$.`,
    ],
  },
  {
    place: ["svd", "singular-values"],
    claim: r`The eigenvalues of $A^TA$ are never negative.`,
    steps: [
      r`Let $A^TA\mathbf{v} = \lambda\mathbf{v}$ with $\mathbf{v} \neq \mathbf{0}$.`,
      r`Multiply by $\mathbf{v}^T$ from the left: $\mathbf{v}^TA^TA\mathbf{v} = \lambda\mathbf{v}^T\mathbf{v}$.`,
      r`The left side is $|A\mathbf{v}|^2$, and $\mathbf{v}^T\mathbf{v}$ is $|\mathbf{v}|^2$. So $|A\mathbf{v}|^2 = \lambda|\mathbf{v}|^2$.`,
      r`Since $|A\mathbf{v}|^2 \geq 0$ and $|\mathbf{v}|^2 > 0$, $\lambda \geq 0$.`,
    ],
  },
];
