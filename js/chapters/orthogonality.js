import { example, formula, lab, mistake, paragraph, question, theorem } from "./blocks.js";

const r = String.raw;

export const ORTHOGONALITY = {
  slug: "orthogonality",
  part: 2,
  title: "Inner products, orthogonality and least squares",
  hook: r`Right angles turn messy projections into clean formulas, for vectors in space and for best-fit curves alike.`,
  facts: ["Orthogonal complements", "Gram-Schmidt and QR", "Projection onto a subspace", "Normal equations", "Inner products of functions"],
  sections: [
    {
      id: "dot-products",
      title: "Dot products and orthogonal complements",
      courses: ["102", "125", "126", "225", "227"],
      blocks: [
        paragraph(r`The dot product $\mathbf{u} \cdot \mathbf{v} = u_1v_1 + \cdots + u_nv_n$ measures lengths and angles: $|\mathbf{u}|^2 = \mathbf{u} \cdot \mathbf{u}$ and $\mathbf{u} \cdot \mathbf{v} = |\mathbf{u}||\mathbf{v}|\cos\theta$. Two vectors are orthogonal when their dot product is 0.`),
        theorem("Projection onto a line", r`The point of the line through $\mathbf{a} \neq \mathbf{0}$ that is closest to $\mathbf{b}$ is $\mathbf{p} = \dfrac{\mathbf{a} \cdot \mathbf{b}}{\mathbf{a} \cdot \mathbf{a}}\,\mathbf{a}$.`, [
          r`The error $\mathbf{b} - t\mathbf{a}$ is perpendicular to $\mathbf{a}$ exactly when $\mathbf{a} \cdot \mathbf{b} - t(\mathbf{a} \cdot \mathbf{a}) = 0$. That gives the $t$ in the formula.`,
          r`Any other point of the line is $\mathbf{p} + s\mathbf{a}$ with $s \neq 0$. By the Pythagorean theorem, $|\mathbf{b} - \mathbf{p} - s\mathbf{a}|^2 = |\mathbf{b} - \mathbf{p}|^2 + s^2|\mathbf{a}|^2$, which is larger.`,
        ]),
        theorem("Orthogonal vectors are independent", r`Nonzero vectors that are orthogonal to each other are linearly independent.`, [
          r`Suppose $c_1\mathbf{v}_1 + \cdots + c_k\mathbf{v}_k = \mathbf{0}$. Take the dot product of both sides with $\mathbf{v}_i$.`,
          r`Every term vanishes except $c_i(\mathbf{v}_i \cdot \mathbf{v}_i)$. Since $\mathbf{v}_i \cdot \mathbf{v}_i \neq 0$, we get $c_i = 0$.`,
        ]),
        paragraph(r`The orthogonal complement $W^\perp$ of a subspace $W$ is the set of all vectors that are perpendicular to every vector in $W$. In $\mathbb{R}^3$, the complement of a plane through the origin is its normal line.`),
        question(r`Find $W^\perp$ when $W$ is the span of $(1, 1, 0)$ and $(0, 1, 1)$.`, r`Solve $x + y = 0$ and $y + z = 0$. This gives the line through $(1, -1, 1)$.`),
        question(r`Project $(3, 4)$ onto the line through $(1, 0)$.`, r`$(3, 0)$. The error $(0, 4)$ is perpendicular to the line.`),
      ],
    },
    {
      id: "gram-schmidt",
      title: "Gram-Schmidt and QR",
      courses: ["102", "126", "225", "227"],
      uses: ["orthogonality/dot-products"],
      blocks: [
        paragraph(r`Gram-Schmidt turns any basis into an orthonormal one, where all vectors have length 1 and are perpendicular to each other. It has one idea: from each new vector, subtract its projections on the vectors you already have.`),
        lab("gram-schmidt"),
        paragraph(r`In MATH 225 the same calculation is written as a factorization. The columns of $Q$ are the orthonormal vectors, and $R$ records the numbers used along the way.`),
        theorem("QR factorization", r`If the columns of $A$ are independent, then $A = QR$, where $Q$ has orthonormal columns and $R$ is upper triangular with positive diagonal entries.`, [
          r`Gram-Schmidt gives $\mathbf{q}_j = \mathbf{w}_j / |\mathbf{w}_j|$, where $\mathbf{w}_j = \mathbf{a}_j - (\mathbf{q}_1 \cdot \mathbf{a}_j)\mathbf{q}_1 - \cdots - (\mathbf{q}_{j-1} \cdot \mathbf{a}_j)\mathbf{q}_{j-1}$.`,
          r`Solve for $\mathbf{a}_j$. It is a combination of $\mathbf{q}_1, \dots, \mathbf{q}_j$ only, and the factor of $\mathbf{q}_j$ is $|\mathbf{w}_j|$.`,
          r`Independent columns make sure that $\mathbf{w}_j \neq \mathbf{0}$, so $|\mathbf{w}_j| > 0$. These factors, column by column, form $R$.`,
        ]),
        mistake(r`Subtract the projections on the new vectors $\mathbf{q}_i$, not on the original $\mathbf{a}_i$. The original vectors are not perpendicular to each other, so their projections overlap.`),
      ],
    },
    {
      id: "projections",
      title: "Projections onto subspaces",
      courses: ["126", "225", "227"],
      uses: ["orthogonality/gram-schmidt", "transformations/matrix-arithmetic"],
      blocks: [
        paragraph(r`With an orthogonal basis $\mathbf{u}_1, \dots, \mathbf{u}_k$ of $W$, you can project onto each basis vector and add the results. No system has to be solved.`),
        formula(r`\mathrm{proj}_W(\mathbf{v}) = \frac{\mathbf{v} \cdot \mathbf{u}_1}{\mathbf{u}_1 \cdot \mathbf{u}_1}\mathbf{u}_1 + \cdots + \frac{\mathbf{v} \cdot \mathbf{u}_k}{\mathbf{u}_k \cdot \mathbf{u}_k}\mathbf{u}_k`),
        theorem("The projection is the closest point", r`$\mathbf{p} = \mathrm{proj}_W(\mathbf{v})$ is the only point of $W$ with $\mathbf{v} - \mathbf{p}$ perpendicular to $W$, and no other point of $W$ is as close to $\mathbf{v}$.`, [
          r`Take the dot product of $\mathbf{v} - \mathbf{p}$ with $\mathbf{u}_i$. Since the $\mathbf{u}_j$ are orthogonal, only one term of $\mathbf{p}$ is left, and the result is $\mathbf{v} \cdot \mathbf{u}_i - \mathbf{v} \cdot \mathbf{u}_i = 0$.`,
          r`Any other point of $W$ is $\mathbf{p} + \mathbf{w}$ with $\mathbf{w} \neq \mathbf{0}$ in $W$. By the Pythagorean theorem, $|\mathbf{v} - \mathbf{p} - \mathbf{w}|^2 = |\mathbf{v} - \mathbf{p}|^2 + |\mathbf{w}|^2$, which is larger.`,
          r`If $\mathbf{p} + \mathbf{w}$ also had a perpendicular error, then $\mathbf{w}$ would be perpendicular to itself, so $\mathbf{w} = \mathbf{0}$.`,
        ]),
        mistake(r`The formula needs an orthogonal basis. With a slanted basis the separate projections overlap, and their sum is wrong. Use Gram-Schmidt first.`),
        paragraph(r`If the columns of $Q$ are an orthonormal basis of $W$, the projection matrix is $QQ^T$. If $Q$ is square, $W$ is the whole space and $QQ^T = I$. Such a $Q$ is called an orthogonal matrix, and $Q^{-1} = Q^T$.`),
        theorem("Orthogonal matrices keep lengths and angles", r`If $Q^TQ = I$, then $(Q\mathbf{x}) \cdot (Q\mathbf{y}) = \mathbf{x} \cdot \mathbf{y}$ for all $\mathbf{x}$ and $\mathbf{y}$.`, [
          r`Write the dot product as a matrix product: $(Q\mathbf{x})^T(Q\mathbf{y}) = \mathbf{x}^TQ^TQ\mathbf{y} = \mathbf{x}^T\mathbf{y}$.`,
          r`With $\mathbf{y} = \mathbf{x}$ this says that lengths stay the same. Lengths and dot products together determine angles.`,
        ]),
        paragraph(r`In the plane, every orthogonal matrix is a rotation, with determinant 1, or a reflection, with determinant $-1$.`),
        mistake(r`A matrix with perpendicular columns is not automatically orthogonal. The columns must also have length 1.`),
        question(r`Is $\begin{bmatrix} 1 & -1 \\ 1 & 1 \end{bmatrix}$ orthogonal?`, r`No. The columns are perpendicular, but their length is $\sqrt{2}$. Dividing the matrix by $\sqrt{2}$ makes it orthogonal.`),
      ],
    },
    {
      id: "least-squares",
      title: "Least squares and the normal equations",
      courses: ["225"],
      uses: ["orthogonality/projections"],
      blocks: [
        paragraph(r`Real data rarely fits a model exactly. Five measurements and a line with two unknowns give five equations, and usually no solution. Least squares asks for the $\hat{\mathbf{x}}$ that makes the error $|\mathbf{b} - A\mathbf{x}|$ as small as possible.`),
        lab("least-squares"),
        theorem("Normal equations", r`$\hat{\mathbf{x}}$ minimizes $|\mathbf{b} - A\mathbf{x}|$ exactly when $A^TA\hat{\mathbf{x}} = A^T\mathbf{b}$. If the columns of $A$ are independent, there is exactly one such $\hat{\mathbf{x}}$.`, [
          r`The closest point $A\hat{\mathbf{x}}$ of the column space is the one whose error is perpendicular to every column. This is the projection argument again.`,
          r`Perpendicular to every column means $A^T(\mathbf{b} - A\hat{\mathbf{x}}) = \mathbf{0}$, which is the normal equation.`,
          r`If $A^TA\mathbf{x} = \mathbf{0}$, then $|A\mathbf{x}|^2 = \mathbf{x}^TA^TA\mathbf{x} = 0$, so $A\mathbf{x} = \mathbf{0}$. With independent columns this forces $\mathbf{x} = \mathbf{0}$, so $A^TA$ is invertible.`,
        ]),
        example("Why QR helps", [
          r`Put $A = QR$ into the normal equations: $R^TQ^TQR\hat{\mathbf{x}} = R^TQ^T\mathbf{b}$.`,
          r`Since $Q^TQ = I$ and $R^T$ is invertible, this becomes $R\hat{\mathbf{x}} = Q^T\mathbf{b}$.`,
          r`$R$ is triangular, so back substitution finishes the job. This also avoids $A^TA$, which makes rounding errors worse.`,
        ]),
        mistake(r`Do not cancel $A^T$ from the normal equations. $A^T$ is usually not square, and $A\hat{\mathbf{x}} = \mathbf{b}$ had no solution to begin with.`),
      ],
    },
    {
      id: "inner-products",
      title: "Inner products and function spaces",
      courses: ["126", "225", "227"],
      blocks: [
        paragraph(r`An inner product $\langle \mathbf{u}, \mathbf{v} \rangle$ is any rule that behaves like the dot product. On a real vector space it is symmetric, linear in each part, and $\langle \mathbf{v}, \mathbf{v} \rangle > 0$ unless $\mathbf{v} = \mathbf{0}$. Everything in this chapter works for any inner product.`),
        paragraph(r`For continuous functions on $[-1, 1]$, a natural choice is an integral. It gives functions a length and an angle.`),
        formula(r`\langle f, g \rangle = \int_{-1}^{1} f(x)\,g(x)\,dx`),
        lab("functions"),
        theorem("Cauchy-Schwarz inequality", r`$|\langle \mathbf{u}, \mathbf{v} \rangle| \leq \|\mathbf{u}\|\,\|\mathbf{v}\|$ in every inner product space.`, [
          r`If $\mathbf{v} = \mathbf{0}$, both sides are 0. Otherwise let $\mathbf{p}$ be the projection of $\mathbf{u}$ onto $\mathbf{v}$.`,
          r`$\mathbf{u} - \mathbf{p}$ is orthogonal to $\mathbf{p}$, so $\|\mathbf{u}\|^2 = \|\mathbf{p}\|^2 + \|\mathbf{u} - \mathbf{p}\|^2 \geq \|\mathbf{p}\|^2$.`,
          r`The formula for the projection gives $\|\mathbf{p}\| = |\langle \mathbf{u}, \mathbf{v} \rangle| / \|\mathbf{v}\|$. Multiply by $\|\mathbf{v}\|$.`,
        ]),
        question(r`Are $1$ and $x$ orthogonal on $[-1, 1]$? What about $1$ and $x^2$?`, r`$\int_{-1}^{1} x\,dx = 0$, so $1$ and $x$ are orthogonal. $\int_{-1}^{1} x^2\,dx = \tfrac{2}{3}$, so $1$ and $x^2$ are not.`),
      ],
    },
  ],
  references: {
    strang: ["3.1 Orthogonal Vectors and Subspaces", "3.2 Cosines and Projections onto Lines", "3.3 Projections and Least Squares", "3.4 Orthogonal Bases and Gram-Schmidt"],
    hefferon: ["One.II.2 Length and Angle Measures", "Three.VI.1 Orthogonal Projection Into a Line", "Three.VI.2 Gram-Schmidt Orthogonalization", "Three.VI.3 Projection Into a Subspace", "Three, Topic: Line of Best Fit", "Three, Topic: Orthonormal Matrices"],
    boyd: ["3. Norm and distance", "5. Linear independence (Gram-Schmidt algorithm)", "10. Matrix multiplication (QR factorization)", "12. Least squares", "13. Least squares data fitting"],
  },
};
