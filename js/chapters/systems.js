import { example, formula, lab, mistake, paragraph, question, theorem } from "./blocks.js";

const r = String.raw;
const FIRST_YEAR = ["102", "125", "126", "127"];

export const SYSTEMS = {
  slug: "systems",
  part: 1,
  title: "Vectors, linear combinations and systems",
  hook: r`Solving $A\mathbf{x} = \mathbf{b}$ means finding the exact mix of the columns of $A$ that reaches $\mathbf{b}$.`,
  facts: ["Span and linear independence", "Row and column pictures", "Row reduction", "General = particular + homogeneous", "Lines, planes and the cross product"],
  sections: [
    {
      id: "vectors",
      title: "Vectors, span and linear independence",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`A vector in $\mathbb{R}^n$ is a list of $n$ numbers. In the plane you can picture it as an arrow. You can do two things with vectors: add them, and multiply them by a number.`),
        paragraph(r`Now a question. You have two arrows and may only stretch them and add them. Can you reach every point of the plane? Try it before you read on.`),
        lab("span"),
        paragraph(r`Usually you can. Two arrows in different directions give a grid that covers the plane. When the second arrow lies on the line of the first one, it adds nothing new, and the grid collapses to a line.`),
        paragraph(r`What you did with the sliders is called a linear combination. For vectors $\mathbf{a}_1, \dots, \mathbf{a}_n$ and numbers $x_1, \dots, x_n$, it is`),
        formula(r`x_1\mathbf{a}_1 + x_2\mathbf{a}_2 + \cdots + x_n\mathbf{a}_n`),
        paragraph(r`The span of some vectors is the set of all their combinations. In the lab it was the whole plane or a line.`),
        paragraph(r`How can you see the collapse without a picture? If $\mathbf{v} = k\mathbf{u}$, then $k\mathbf{u} - \mathbf{v} = \mathbf{0}$. So you can combine the vectors to $\mathbf{0}$ without using only zeros as factors. This works for any number of vectors, and it is the definition.`),
        theorem("Linear independence", r`Vectors $\mathbf{a}_1, \dots, \mathbf{a}_n$ are independent when $x_1\mathbf{a}_1 + \cdots + x_n\mathbf{a}_n = \mathbf{0}$ happens only for $x_1 = \cdots = x_n = 0$. This is the same as saying that none of them is a combination of the others.`, [
          r`Suppose one vector is a combination of the others, for example $\mathbf{a}_1 = c_2\mathbf{a}_2 + \cdots + c_n\mathbf{a}_n$. Moving everything to one side gives a combination equal to $\mathbf{0}$ in which $\mathbf{a}_1$ has the factor 1. So the vectors are dependent.`,
          r`Now suppose they are dependent, so $x_1\mathbf{a}_1 + \cdots + x_n\mathbf{a}_n = \mathbf{0}$ with some $x_i \neq 0$. Divide by $x_i$ and solve for $\mathbf{a}_i$. This writes $\mathbf{a}_i$ as a combination of the others.`,
        ]),
        example("A test by calculation", [
          r`Are $\mathbf{u} = (1, 2)$ and $\mathbf{v} = (3, 5)$ independent? Look for $c_1$ and $c_2$ with $c_1\mathbf{u} + c_2\mathbf{v} = \mathbf{0}$.`,
          r`This means $c_1 + 3c_2 = 0$ and $2c_1 + 5c_2 = 0$. The first equation gives $c_1 = -3c_2$, and then the second one gives $-c_2 = 0$.`,
          r`So $c_1 = c_2 = 0$ is the only way, and the vectors are independent.`,
        ]),
        mistake(r`Three vectors can be dependent even when no two of them point along the same line. Checking pairs is not enough.`),
        question(r`Are $(1, 0)$, $(0, 1)$ and $(1, 1)$ independent?`, r`No. $(1, 1) = (1, 0) + (0, 1)$, even though no two of them are parallel.`),
      ],
    },
    {
      id: "two-pictures",
      title: "Two pictures of one system",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`A system of equations can be read in two ways. Reading by rows, each equation is a line, and a solution is a point on all of them. Reading by columns, the unknowns are amounts, and you look for the mix of columns that gives $\mathbf{b}$.`),
        formula(r`\begin{bmatrix} 2 & -1 \\ 1 & 1 \end{bmatrix}\begin{bmatrix} x_1 \\ x_2 \end{bmatrix} = x_1\begin{bmatrix} 2 \\ 1 \end{bmatrix} + x_2\begin{bmatrix} -1 \\ 1 \end{bmatrix} = \begin{bmatrix} 1 \\ 5 \end{bmatrix}`),
        lab("row-column"),
        paragraph(r`The column view explains when a system can fail. If the columns lie on one line, their combinations never leave that line. Any $\mathbf{b}$ off the line is out of reach.`),
        theorem("When a solution exists", r`$A\mathbf{x} = \mathbf{b}$ has a solution exactly when $\mathbf{b}$ is in the span of the columns of $A$.`, [
          r`For every $\mathbf{x}$, the product $A\mathbf{x}$ is $x_1\mathbf{a}_1 + \cdots + x_n\mathbf{a}_n$, a combination of the columns.`,
          r`So a solution is a list of numbers that writes $\mathbf{b}$ as such a combination. One exists exactly when $\mathbf{b}$ is in the span.`,
        ]),
      ],
    },
    {
      id: "row-reduction",
      title: "Row reduction",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`Row reduction replaces a system by a simpler one with the same solutions. Three moves are allowed: swap two rows, multiply a row by a number that is not 0, and add a multiple of one row to another.`),
        paragraph(r`The goal is reduced row echelon form. The first nonzero entry of each row is a 1, called a pivot. Each pivot is to the right of the one above it, every other entry in its column is 0, and rows of zeros are at the bottom.`),
        lab("row-reduction"),
        theorem("Row operations are safe", r`Row operations do not change the solutions of a system.`, [
          r`If $\mathbf{x}$ solves the old equations, it also solves the new ones, because each new equation is built from old ones.`,
          r`Every move can be undone by another move of the same kind. So a solution of the new system also solves the old one.`,
        ]),
        paragraph(r`Columns with a pivot belong to pivot variables. The other columns belong to free variables, which can take any value. The number of pivots is the rank.`),
        mistake(r`A row $0 = 0$ does not mean that there are infinitely many solutions. It only means that one equation was redundant. Count the free variables instead.`),
        question(r`A consistent system has 4 unknowns and rank 3. How many solutions does it have?`, r`Infinitely many. There is $4 - 3 = 1$ free variable, and each value of it gives a different solution.`),
      ],
    },
    {
      id: "solution-sets",
      title: "General = particular + homogeneous",
      courses: FIRST_YEAR,
      blocks: [
        paragraph(r`If a system has more than one solution, the solutions are never scattered. They form a line, a plane or a larger flat set, and that set is a shifted copy of the solutions of $A\mathbf{x} = \mathbf{0}$.`),
        example("Parametric vector form", [
          r`Solve $x_1 + 2x_2 = 1$ and $x_3 = 2$. The pivots are in columns 1 and 3, so $x_2 = s$ is free.`,
          r`Then $x_1 = 1 - 2s$, $x_2 = s$ and $x_3 = 2$.`,
          r`Split off the parameter: $\mathbf{x} = (1, 0, 2) + s(-2, 1, 0)$. The first vector is a particular solution, and the second one solves the homogeneous system.`,
        ]),
        paragraph(r`This split works for every system.`),
        theorem("General = particular + homogeneous", r`Let $\mathbf{p}$ be one solution of $A\mathbf{x} = \mathbf{b}$. Then the solutions are exactly the vectors $\mathbf{p} + \mathbf{h}$, where $A\mathbf{h} = \mathbf{0}$.`, [
          r`Each $\mathbf{p} + \mathbf{h}$ is a solution, because $A(\mathbf{p} + \mathbf{h}) = A\mathbf{p} + A\mathbf{h} = \mathbf{b} + \mathbf{0} = \mathbf{b}$.`,
          r`Let $\mathbf{x}$ be any solution and set $\mathbf{h} = \mathbf{x} - \mathbf{p}$. Then $A\mathbf{h} = \mathbf{b} - \mathbf{b} = \mathbf{0}$, and $\mathbf{x} = \mathbf{p} + \mathbf{h}$. So there are no other solutions.`,
        ]),
        paragraph(r`It follows that a system over the real numbers has no solution, one solution, or infinitely many. Two different solutions already give a whole line of them.`),
        question(r`Can the solutions of $A\mathbf{x} = \mathbf{b}$ form a subspace when $\mathbf{b} \neq \mathbf{0}$?`, r`No. A subspace contains $\mathbf{0}$, but $A\mathbf{0} = \mathbf{0} \neq \mathbf{b}$.`),
      ],
    },
    {
      id: "lines-and-planes",
      title: "Lines, planes and the cross product",
      courses: ["102", "125", "126"],
      blocks: [
        paragraph(r`A line through $\mathbf{p}$ in the direction $\mathbf{d}$ is the set of points $\mathbf{p} + t\mathbf{d}$. A plane needs two independent directions: $\mathbf{p} + s\mathbf{u} + t\mathbf{v}$.`),
        paragraph(r`In $\mathbb{R}^3$ a plane also has a normal vector $\mathbf{n}$, which is perpendicular to it. A point $\mathbf{x}$ is on the plane exactly when $\mathbf{n} \cdot (\mathbf{x} - \mathbf{p}) = 0$. The factors of $x$, $y$ and $z$ in the equation of a plane are the entries of $\mathbf{n}$.`),
        formula(r`\mathbf{u} \times \mathbf{v} = (u_2v_3 - u_3v_2,\; u_3v_1 - u_1v_3,\; u_1v_2 - u_2v_1)`),
        theorem("What the cross product does", r`$\mathbf{u} \times \mathbf{v}$ is perpendicular to both $\mathbf{u}$ and $\mathbf{v}$. Its length is the area of the parallelogram between them.`, [
          r`For the first part, multiply out $\mathbf{u} \cdot (\mathbf{u} \times \mathbf{v}) = u_1(u_2v_3 - u_3v_2) + u_2(u_3v_1 - u_1v_3) + u_3(u_1v_2 - u_2v_1)$. The six terms cancel in pairs. The same works for $\mathbf{v}$.`,
          r`For the second part, multiplying out shows that $|\mathbf{u} \times \mathbf{v}|^2 = |\mathbf{u}|^2|\mathbf{v}|^2 - (\mathbf{u} \cdot \mathbf{v})^2$.`,
          r`Since $\mathbf{u} \cdot \mathbf{v} = |\mathbf{u}||\mathbf{v}|\cos\theta$, the right side is $|\mathbf{u}|^2|\mathbf{v}|^2\sin^2\theta$. Its square root is base times height.`,
        ]),
        mistake(r`$\mathbf{u} \times \mathbf{v} = -(\mathbf{v} \times \mathbf{u})$. Swapping the order flips the direction.`),
        question(r`Find a normal vector of the plane $2x - y + 3z = 6$.`, r`$(2, -1, 3)$. You can read it off the factors.`),
      ],
    },
  ],
  references: {
    strang: ["1.2 The Geometry of Linear Equations", "1.3 An Example of Gaussian Elimination", "2.2 Solving Ax = 0 and Ax = b", "2.3 Linear Independence, Basis, and Dimension"],
    hefferon: ["One.I.1 Gauss' Method", "One.I.2 Describing the Solution Set", "One.I.3 General = Particular + Homogeneous", "One.II.1 Vectors in Space", "One.III.1 Gauss-Jordan Reduction", "Two.II.1 Linear independence, Definition and Examples"],
    boyd: ["1. Vectors", "5. Linear independence", "8. Linear equations"],
  },
};
