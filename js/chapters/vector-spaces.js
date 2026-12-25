import { example, lab, mistake, paragraph, question, theorem } from "./blocks.js";

const r = String.raw;

export const VECTOR_SPACES = {
  slug: "vector-spaces",
  part: 2,
  title: "Abstract vector spaces and coordinates",
  hook: r`Polynomials, matrices and functions all behave like $\mathbb{R}^n$ once you choose a basis.`,
  facts: ["Vector space axioms and fields", "Bases and dimension", "Coordinates as translators", "Change of basis", "Direct sums and quotients"],
  sections: [
    {
      id: "axioms",
      title: "Vector spaces and fields",
      courses: ["127", "225", "227"],
      blocks: [
        paragraph(r`The earlier chapters rarely used the fact that vectors are lists of numbers. We only added them and multiplied them by scalars. A vector space is any set where these two operations follow the usual rules.`),
        paragraph(r`The rules say that addition can be done in any order, that there is a zero vector, that every vector has a negative, that $1\mathbf{v} = \mathbf{v}$, and that brackets multiply out as usual. Polynomials, matrices and continuous functions all qualify.`),
        paragraph(r`The scalars come from a field, which is a number system where you can add, subtract, multiply, and divide by anything except 0. The real numbers $\mathbb{R}$ and the complex numbers $\mathbb{C}$ are fields. The integers are not, because $1/2$ is missing.`),
        theorem("Small facts that need a proof", r`In every vector space, $0\mathbf{v} = \mathbf{0}$ and $(-1)\mathbf{v} = -\mathbf{v}$.`, [
          r`$0\mathbf{v} = (0 + 0)\mathbf{v} = 0\mathbf{v} + 0\mathbf{v}$. Add the negative of $0\mathbf{v}$ to both sides. What is left is $\mathbf{0} = 0\mathbf{v}$.`,
          r`$\mathbf{v} + (-1)\mathbf{v} = (1 + (-1))\mathbf{v} = 0\mathbf{v} = \mathbf{0}$. So $(-1)\mathbf{v}$ is the negative of $\mathbf{v}$.`,
        ]),
        mistake(r`The polynomials of degree exactly 2 are not a vector space. $x^2 + (-x^2) = 0$ does not have degree 2. The polynomials of degree at most 2 are one.`),
        question(r`Is $\mathbb{C}$ a vector space over $\mathbb{R}$? What is its dimension?`, r`Yes. Every complex number is $a \cdot 1 + b \cdot i$ with real $a$ and $b$ in exactly one way, so the dimension is 2. Over $\mathbb{C}$ itself, the dimension is 1.`),
      ],
    },
    {
      id: "bases",
      title: "Bases and dimension",
      courses: ["127", "225", "227"],
      blocks: [
        paragraph(r`A basis is an independent set of vectors that spans the subspace. It gives every vector exactly one address. The number of vectors in a basis is the dimension, and it is the same for every basis.`),
        theorem("Coordinates are unique", r`If $\mathbf{b}_1, \dots, \mathbf{b}_k$ is a basis of $W$, every vector of $W$ is a combination of the basis vectors in exactly one way.`, [
          r`At least one way exists, because a basis spans $W$.`,
          r`Suppose $c_1\mathbf{b}_1 + \cdots + c_k\mathbf{b}_k = d_1\mathbf{b}_1 + \cdots + d_k\mathbf{b}_k$. Subtracting gives $(c_1 - d_1)\mathbf{b}_1 + \cdots + (c_k - d_k)\mathbf{b}_k = \mathbf{0}$.`,
          r`The basis vectors are independent, so every $c_i - d_i = 0$. The two ways are the same.`,
        ]),
        theorem("Every basis has the same size", r`If a space has a basis with $n$ vectors, any $n + 1$ vectors in it are dependent. So all bases have the same number of vectors.`, [
          r`Let $\mathbf{w}_1, \dots, \mathbf{w}_{n+1}$ be any vectors, and write each one in the basis. The coordinates form a matrix $C$ with $n$ rows and $n + 1$ columns.`,
          r`$C\mathbf{x} = \mathbf{0}$ has more unknowns than equations, so it has a solution $\mathbf{x} \neq \mathbf{0}$.`,
          r`This $\mathbf{x}$ gives a combination of the $\mathbf{w}_j$ that equals $\mathbf{0}$, so they are dependent.`,
          r`If one basis had more vectors than another, it would be dependent. So no basis is larger than another.`,
        ]),
        example("Dimensions worth knowing", [
          r`Polynomials of degree at most $n$ have the basis $1, x, \dots, x^n$, so the dimension is $n + 1$.`,
          r`$m \times n$ matrices have dimension $mn$, one for each entry.`,
          r`Symmetric $2 \times 2$ matrices have dimension 3. You choose both diagonal entries and one entry off the diagonal.`,
        ]),
        mistake(r`The polynomials of degree at most 3 have dimension 4, not 3. The constant polynomials count too.`),
        question(r`What is the dimension of the space of polynomials $p$ of degree at most 2 with $p(1) = 0$?`, r`2. The condition removes one dimension from 3. A basis is $x - 1$ and $x^2 - 1$.`),
      ],
    },
    {
      id: "coordinates",
      title: "Coordinates as translators",
      courses: ["127", "225", "227"],
      uses: ["transformations/linear-maps"],
      blocks: [
        paragraph(r`A basis $\mathcal{B} = (\mathbf{b}_1, \dots, \mathbf{b}_n)$ translates vectors into lists of numbers. If $\mathbf{v} = c_1\mathbf{b}_1 + \cdots + c_n\mathbf{b}_n$, then $[\mathbf{v}]_{\mathcal{B}} = (c_1, \dots, c_n)$.`),
        paragraph(r`The translation respects sums and multiples, and nothing is lost. So any question about independence, span or dimension can be answered with the lists. This is why every $n$-dimensional real space behaves like $\mathbb{R}^n$.`),
        theorem("A basis turns a map into a matrix", r`Let $T: V \to W$ be linear. Choose a basis $\mathbf{b}_1, \dots, \mathbf{b}_n$ of $V$ and a basis of $W$. Then $T$ is described by the matrix whose column $j$ holds the coordinates of $T(\mathbf{b}_j)$.`, [
          r`Write $\mathbf{v} = c_1\mathbf{b}_1 + \cdots + c_n\mathbf{b}_n$. Since $T$ is linear, $T(\mathbf{v}) = c_1T(\mathbf{b}_1) + \cdots + c_nT(\mathbf{b}_n)$.`,
          r`Taking coordinates in $W$ also respects sums and multiples. So the coordinates of $T(\mathbf{v})$ are the same combination of the columns, which is the matrix times $(c_1, \dots, c_n)$.`,
        ]),
        example("The derivative as a matrix", [
          r`On polynomials of degree at most 2, use the basis $1, x, x^2$.`,
          r`The derivatives are $0$, $1$ and $2x$. Their coordinates are the columns of $D = \begin{bmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{bmatrix}$.`,
          r`The rank is 2 and the nullity is 1. The null space holds the constant polynomials.`,
        ]),
        example("Testing polynomials with row reduction", [
          r`Are $1 + x$, $x + x^2$ and $1 - x^2$ independent? Use coordinates in the basis $1, x, x^2$.`,
          r`They become $(1, 1, 0)$, $(0, 1, 1)$ and $(1, 0, -1)$.`,
          r`The first minus the second equals the third. So the polynomials are dependent, with the same relation.`,
        ]),
        question(r`What are the coordinates of $3 + 2x$ in the basis $1 + x,\; 1 - x$?`, r`$\left(\tfrac{5}{2}, \tfrac{1}{2}\right)$, because $\tfrac{5}{2}(1 + x) + \tfrac{1}{2}(1 - x) = 3 + 2x$.`),
      ],
    },
    {
      id: "change-of-basis",
      title: "Change of basis",
      courses: ["225", "227"],
      uses: ["vector-spaces/coordinates", "transformations/inverses"],
      blocks: [
        paragraph(r`A vector is not its coordinates. Coordinates are an address, and the address depends on the basis. If the basis vectors are the columns of $P$, then $\mathbf{v} = P[\mathbf{v}]_{\mathcal{B}}$, so $[\mathbf{v}]_{\mathcal{B}} = P^{-1}\mathbf{v}$.`),
        lab("change-of-basis"),
        theorem("Between two new bases", r`Let the columns of $P_{\mathcal{B}}$ and $P_{\mathcal{C}}$ be the vectors of the bases $\mathcal{B}$ and $\mathcal{C}$. Then $[\mathbf{v}]_{\mathcal{C}} = P_{\mathcal{C} \leftarrow \mathcal{B}}\,[\mathbf{v}]_{\mathcal{B}}$ with $P_{\mathcal{C} \leftarrow \mathcal{B}} = P_{\mathcal{C}}^{-1}P_{\mathcal{B}}$.`, [
          r`Both sides describe the same vector: $\mathbf{v} = P_{\mathcal{B}}[\mathbf{v}]_{\mathcal{B}} = P_{\mathcal{C}}[\mathbf{v}]_{\mathcal{C}}$.`,
          r`Multiply by $P_{\mathcal{C}}^{-1}$ to get $[\mathbf{v}]_{\mathcal{C}} = P_{\mathcal{C}}^{-1}P_{\mathcal{B}}[\mathbf{v}]_{\mathcal{B}}$.`,
          r`With $\mathbf{v} = \mathbf{b}_j$ this shows that column $j$ of $P_{\mathcal{C} \leftarrow \mathcal{B}}$ is $[\mathbf{b}_j]_{\mathcal{C}}$.`,
        ]),
        mistake(r`$P$ turns new coordinates into old ones, which is the opposite of what many people expect. Its columns are the new basis vectors written in the old basis.`),
        question(r`What is $P_{\mathcal{B} \leftarrow \mathcal{C}}$ in terms of $P_{\mathcal{C} \leftarrow \mathcal{B}}$?`, r`Its inverse. Translating there and back changes nothing.`),
      ],
    },
    {
      id: "direct-sums",
      title: "Direct sums and quotient spaces",
      courses: ["227"],
      blocks: [
        paragraph(r`$V$ is the direct sum $U \oplus W$ of two subspaces when every vector is $\mathbf{u} + \mathbf{w}$ in exactly one way. This splits a problem into two smaller ones.`),
        theorem("Test for a direct sum", r`Let $V = U + W$, so that every vector is some $\mathbf{u} + \mathbf{w}$. The sum is direct exactly when $U \cap W$ contains only $\mathbf{0}$.`, [
          r`Suppose $U \cap W$ contains only $\mathbf{0}$ and $\mathbf{u} + \mathbf{w} = \mathbf{u}' + \mathbf{w}'$. Then $\mathbf{u} - \mathbf{u}' = \mathbf{w}' - \mathbf{w}$ is in both subspaces, so it is $\mathbf{0}$, and the two ways are the same.`,
          r`Suppose some $\mathbf{z} \neq \mathbf{0}$ is in both. Then $\mathbf{0} = \mathbf{0} + \mathbf{0} = \mathbf{z} + (-\mathbf{z})$ are two different ways to write $\mathbf{0}$, so the sum is not direct.`,
        ]),
        paragraph(r`A quotient does the opposite of choosing a subspace. It ignores one. In $V/W$, two vectors count as equal when their difference is in $W$. The elements are the parallel copies $\mathbf{v} + W$.`),
        paragraph(r`You have already seen this picture. In the subspaces lab in chapter 2, all points on the dotted line $\mathbf{x} + \mathrm{Null}(A)$ have the same image. If you treat each such line as a single point, $A$ no longer sends two points to the same place.`),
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
    strang: ["2.1 Vector Spaces and Subspaces", "2.3 Linear Independence, Basis, and Dimension", "2.6 Linear Transformations", "Appendix A Intersection, Sum, and Product of Spaces"],
    hefferon: ["Two.I.1 Vector space, Definition and Examples", "Two.III.1 Basis", "Two.III.2 Dimension", "Two.III.4 Combining Subspaces", "Two, Topic: Fields", "Three.I.2 Dimension Characterizes Isomorphism", "Three.V.1 Changing Representations of Vectors"],
    boyd: ["5. Linear independence (basis)"],
  },
  referenceNote: "Strang and Hefferon do not treat quotient spaces as a topic of their own. The Boyd and Vandenberghe slides work only with vectors of numbers.",
};
