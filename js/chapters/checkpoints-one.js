// The Pause and Check questions for chapters 1 to 3. js/chapters/blocks.js
// describes a checkpoint. The first option is always the correct one, and the
// page shows the options in a random order.

import { checkpoint } from "./blocks.js";

const r = String.raw;

export const CHECKPOINTS_ONE = {
  systems: [
    checkpoint("vectors", r`Let $\mathbf{u} = (1, 2)$, $\mathbf{v} = (3, 6)$ and $\mathbf{w} = (0, 1)$. Which of these span the whole plane?`, [
      [r`$\mathbf{u}$ and $\mathbf{w}$`, r`They point in different directions, so their combinations reach every point of the plane.`],
      [r`$\mathbf{u}$ and $\mathbf{v}$`, r`$\mathbf{v} = 3\mathbf{u}$, so both lie on one line and you never leave it.`],
      [r`Only all three together`, r`All three do span the plane, but two independent vectors are already enough.`],
      [r`No choice of these vectors`, r`Compare $\mathbf{u}$ and $\mathbf{w}$. Neither is a multiple of the other.`],
    ]),
    checkpoint("two-pictures", r`The columns of $A$ are $(1, 2)$ and $(2, 4)$. For which $\mathbf{b}$ does $A\mathbf{x} = \mathbf{b}$ have a solution?`, [
      [r`$(3, 6)$`, r`It lies on the line through $(1, 2)$, and this line is everything the columns can reach.`],
      [r`$(3, 5)$`, r`It is close to the line through $(1, 2)$, but not on it. Points on the line have $y = 2x$.`],
      [r`$(1, 0)$`, r`Every combination of the columns has $y = 2x$, and here $0 \neq 2$.`],
      [r`Every $\mathbf{b}$`, r`That needs two independent columns. The second column is twice the first.`],
    ], { hasLab: true }),
    checkpoint("row-reduction", r`A system in three unknowns reduces to $\left[\begin{array}{ccc|c} 1 & 0 & 2 & 3 \\ 0 & 1 & -1 & 4 \\ 0 & 0 & 0 & 0 \end{array}\right]$. How many solutions does it have?`, [
      [r`Infinitely many, because $x_3$ is free`, r`Column 3 has no pivot, so every value of $x_3$ gives a solution.`],
      [r`Exactly one, $(3, 4, 0)$`, r`This is the solution with $x_3 = 0$. Other values of $x_3$ give more.`],
      [r`Infinitely many, because of the row of zeros`, r`The count is right, but not the reason. A row of zeros only says that an equation was redundant.`],
      [r`None, because of the row of zeros`, r`That row says $0 = 0$, which is always true. A row such as $0 = 5$ would mean no solution.`],
    ], { hasLab: true }),
    checkpoint("solution-sets", r`$\mathbf{p}$ solves $A\mathbf{x} = \mathbf{b}$ with $\mathbf{b} \neq \mathbf{0}$, and $\mathbf{h}$ solves $A\mathbf{x} = \mathbf{0}$. Which vector also solves $A\mathbf{x} = \mathbf{b}$?`, [
      [r`$\mathbf{p} + 2\mathbf{h}$`, r`$A(\mathbf{p} + 2\mathbf{h}) = \mathbf{b} + 2 \cdot \mathbf{0} = \mathbf{b}$.`],
      [r`$2\mathbf{p}$`, r`$A(2\mathbf{p}) = 2\mathbf{b}$, and this is not $\mathbf{b}$.`],
      [r`$2\mathbf{p} + \mathbf{h}$`, r`The $\mathbf{h}$ does no harm, but $2\mathbf{p}$ gives $2\mathbf{b}$.`],
      [r`$\mathbf{h}$`, r`$A\mathbf{h} = \mathbf{0}$, and $\mathbf{b}$ is not $\mathbf{0}$.`],
    ]),
    checkpoint("lines-and-planes", r`Which vector is perpendicular to the plane $2x - y + 3z = 6$?`, [
      [r`$(2, -1, 3)$`, r`The factors of $x$, $y$ and $z$ are the entries of the normal vector.`],
      [r`$(2, 1, 3)$`, r`Keep the sign of $y$. The plane has $-y$, so the entry is $-1$.`],
      [r`$(3, -6, 2)$`, r`These are the places where the plane meets the axes. They are points, not a normal vector.`],
      [r`$(1, 2, 0)$`, r`Its dot product with $(2, -1, 3)$ is 0, so it lies along the plane.`],
    ]),
    checkpoint("row-reduction", r`A consistent system has 3 equations and 5 unknowns. How many solutions does it have?`, [
      [r`Infinitely many`, r`There are at most 3 pivots, so at least 2 of the 5 unknowns are free.`],
      [r`Exactly one`, r`That needs a pivot in every column, but 3 rows cannot hold 5 pivots.`],
      [r`Exactly two`, r`Two solutions already give a whole line of them, so a real system never has exactly two.`],
      [r`It depends on the numbers`, r`The numbers decide the rank, but the rank is at most 3 in any case.`],
    ], { isSynthesis: true }),
    checkpoint("vectors", r`The columns of a $3 \times 3$ matrix satisfy $\mathbf{a}_3 = \mathbf{a}_1 + \mathbf{a}_2$. What is certain?`, [
      [r`$A\mathbf{x} = \mathbf{0}$ has a nonzero solution`, r`$(1, 1, -1)$ is one, because $\mathbf{a}_1 + \mathbf{a}_2 - \mathbf{a}_3 = \mathbf{0}$.`],
      [r`$A\mathbf{x} = \mathbf{b}$ never has a solution`, r`It has one whenever $\mathbf{b}$ is in the span of the columns.`],
      [r`Two of the columns are parallel`, r`Not necessarily. $(1, 0, 0)$, $(0, 1, 0)$ and $(1, 1, 0)$ are dependent, but no two are parallel.`],
      [r`$A\mathbf{x} = \mathbf{b}$ has exactly one solution for each $\mathbf{b}$`, r`That needs independent columns.`],
    ], { isSynthesis: true }),
    checkpoint("solution-sets", r`$\mathbf{x}$ and $\mathbf{y}$ both solve $A\mathbf{x} = \mathbf{b}$. Which system does $\mathbf{x} + \mathbf{y}$ solve?`, [
      [r`$A\mathbf{x} = 2\mathbf{b}$`, r`$A(\mathbf{x} + \mathbf{y}) = \mathbf{b} + \mathbf{b}$.`],
      [r`$A\mathbf{x} = \mathbf{b}$`, r`Only if $\mathbf{b} = \mathbf{0}$. Solutions of other systems are not closed under addition.`],
      [r`$A\mathbf{x} = \mathbf{0}$`, r`That is true for the difference $\mathbf{x} - \mathbf{y}$, not for the sum.`],
      [r`None of them for sure`, r`$A$ respects sums, so $A(\mathbf{x} + \mathbf{y})$ is known exactly.`],
    ], { isSynthesis: true }),
  ],
  transformations: [
    checkpoint("linear-maps", r`Which matrix reflects the plane across the y-axis?`, [
      [r`$\begin{bmatrix} -1 & 0 \\ 0 & 1 \end{bmatrix}$`, r`$(1, 0)$ goes to $(-1, 0)$, and $(0, 1)$ stays in place.`],
      [r`$\begin{bmatrix} 1 & 0 \\ 0 & -1 \end{bmatrix}$`, r`This keeps $(1, 0)$ and flips $(0, 1)$, so it reflects across the x-axis.`],
      [r`$\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$`, r`This swaps the two axes, so it reflects across the line $y = x$.`],
      [r`$\begin{bmatrix} -1 & 0 \\ 0 & -1 \end{bmatrix}$`, r`This flips both directions, which is a half turn.`],
    ]),
    checkpoint("composition", r`$R$ rotates by 90° and $S$ is a shear. Which matrix rotates first and then shears?`, [
      [r`$SR$`, r`The matrix next to $\mathbf{x}$ acts first: $(SR)\mathbf{x} = S(R\mathbf{x})$.`],
      [r`$RS$`, r`Here $S$ stands next to $\mathbf{x}$, so the shear would come first.`],
      [r`$R + S$`, r`A sum adds the two results. It does not do one after the other.`],
      [r`Both $RS$ and $SR$`, r`They are different matrices, because a rotation and a shear do not commute.`],
    ], { hasLab: true }),
    checkpoint("inverses", r`A $2 \times 2$ matrix satisfies $A\begin{bmatrix} 1 \\ 1 \end{bmatrix} = \mathbf{0}$. What follows?`, [
      [r`$\det(A) = 0$`, r`A nonzero vector goes to $\mathbf{0}$, so $A$ is not invertible.`],
      [r`$A = 0$`, r`$\begin{bmatrix} 1 & -1 \\ 2 & -2 \end{bmatrix}$ also does this, and it is not the zero matrix.`],
      [r`$A\mathbf{x} = \mathbf{b}$ has a solution for every $\mathbf{b}$`, r`That holds exactly when $A$ is invertible, and it is not.`],
      [r`$A$ is invertible, because $(1, 1) \neq \mathbf{0}$`, r`It is the other way around. An invertible matrix sends only $\mathbf{0}$ to $\mathbf{0}$.`],
    ]),
    checkpoint("four-subspaces", r`$A$ sends the whole plane onto the line $y = 2x$. Which subspace is this line?`, [
      [r`$\mathrm{Col}(A)$`, r`The column space is the set of all outputs.`],
      [r`$\mathrm{Null}(A)$`, r`The null space holds the inputs that go to $\mathbf{0}$. It is on the other side.`],
      [r`$\mathrm{Row}(A)$`, r`The row space is in the input space. The line here is made of outputs.`],
      [r`$\mathrm{Null}(A^T)$`, r`It is in the output space, but it is perpendicular to the column space.`],
    ], { hasLab: true }),
    checkpoint("rank-nullity", r`A $4 \times 7$ matrix has rank 3. What is the dimension of its null space?`, [
      [r`4`, r`$7 - 3 = 4$. Every column without a pivot gives a free variable.`],
      [r`1`, r`This is $4 - 3$. Subtract from the number of columns, not of rows.`],
      [r`3`, r`This is the rank, the dimension of the column space.`],
      [r`0`, r`That needs a pivot in every column, but only 3 of the 7 have one.`],
    ]),
    checkpoint("composition", r`When does $AB = AC$ always give $B = C$?`, [
      [r`When $A$ is invertible`, r`Multiply both sides by $A^{-1}$ from the left.`],
      [r`When $A \neq 0$`, r`$A$ can still flatten space. Then different matrices look the same after it.`],
      [r`When all three are square`, r`Square matrices can be singular, for example $A = \begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$.`],
      [r`When $\det(B) = \det(C)$`, r`Equal determinants do not make matrices equal, and they do not help you cancel $A$.`],
    ], { isSynthesis: true }),
    checkpoint("rank-nullity", r`$A$ is $3 \times 3$ with rank 2. What is impossible?`, [
      [r`$A\mathbf{x} = \mathbf{b}$ has a solution for every $\mathbf{b}$`, r`The column space is only a plane, so some $\mathbf{b}$ are out of reach.`],
      [r`$A\mathbf{x} = \mathbf{0}$ has a nonzero solution`, r`This always happens here, because the nullity is $3 - 2 = 1$.`],
      [r`Two columns of $A$ are independent`, r`This must be true. The rank is the number of independent columns.`],
      [r`$A\mathbf{x} = \mathbf{b}$ has a solution for some $\mathbf{b} \neq \mathbf{0}$`, r`It has one for every $\mathbf{b}$ in the plane $\mathrm{Col}(A)$.`],
    ], { isSynthesis: true }),
    checkpoint("rank-nullity", r`The two columns of a $3 \times 2$ matrix are independent. What do you know about $A\mathbf{x} = \mathbf{b}$?`, [
      [r`It never has more than one solution`, r`The nullity is $2 - 2 = 0$, so two solutions would be equal.`],
      [r`It always has a solution`, r`The columns span only a plane in $\mathbb{R}^3$. Most $\mathbf{b}$ are not on it.`],
      [r`It has exactly one solution, $A^{-1}\mathbf{b}$`, r`$A$ is not square, so it has no inverse.`],
      [r`It can have a line of solutions`, r`That needs a free variable, but both columns have a pivot.`],
    ], { isSynthesis: true }),
    checkpoint("matrix-arithmetic", r`$A$ is $2 \times 3$ and $B$ is $3 \times 2$. How large is $A^TB^T$?`, [
      [r`$3 \times 3$`, r`$A^T$ is $3 \times 2$ and $B^T$ is $2 \times 3$. The inner sizes match, and the outer ones give $3 \times 3$. It equals $(BA)^T$.`],
      [r`$2 \times 2$`, r`This is the size of $AB$. The transposes have the sizes $3 \times 2$ and $2 \times 3$.`],
      [r`$2 \times 3$`, r`A transpose swaps the sizes, so $A^T$ has 3 rows.`],
      [r`The product does not exist`, r`Each row of $A^T$ has 2 entries, and each column of $B^T$ has 2 entries. So it does exist.`],
    ], { hasLab: true }),
    checkpoint("inverse-by-elimination", r`Row reduction turns $[A \mid I]$ into $\left[\begin{array}{cc|cc} 1 & 0 & 2 & -1 \\ 0 & 0 & -3 & 1 \end{array}\right]$. What do you know?`, [
      [r`$A$ is not invertible`, r`The left half has a row of zeros, so $A$ has only one pivot.`],
      [r`$A^{-1} = \begin{bmatrix} 2 & -1 \\ -3 & 1 \end{bmatrix}$`, r`The right half is the inverse only when the left half is $I$.`],
      [r`$A$ is the zero matrix`, r`The zero matrix has no pivots, but here is one.`],
      [r`You need more row operations`, r`The left half is already fully reduced, and it is not $I$.`],
    ], { hasLab: true }),
  ],
  determinants: [
    checkpoint("signed-area", r`A shape has area 4, and $\det(A) = -3$. What does $A$ do to it?`, [
      [r`The area becomes 12, and the shape is flipped over`, r`Areas grow by $|{-3}| = 3$, and the minus sign means a flip.`],
      [r`The area becomes $-12$`, r`An area is never negative. The sign only tells you about the flip.`],
      [r`The area becomes 12, and the shape is not flipped`, r`The size is right, but a negative determinant always flips.`],
      [r`The area becomes 1`, r`The determinant multiplies the area. It is not added to it.`],
    ], { hasLab: true }),
    checkpoint("row-operations", r`$A$ is $3 \times 3$ with $\det(A) = 5$. You double every row. What is the new determinant?`, [
      [r`40`, r`Each of the three rows gives a factor of 2, so it is $2^3 \cdot 5$.`],
      [r`10`, r`This is the result of doubling one row.`],
      [r`30`, r`This adds the factors, $2 + 2 + 2$. They have to be multiplied.`],
      [r`5`, r`Only adding a multiple of one row to another leaves the determinant alone.`],
    ]),
    checkpoint("multiplicativity", r`$\det(A) = 2$ and $\det(B) = -3$. What is $\det(A^{-1}B^2)$?`, [
      [r`$\tfrac{9}{2}$`, r`$\tfrac{1}{2} \cdot (-3)^2 = \tfrac{9}{2}$.`],
      [r`$-\tfrac{9}{2}$`, r`$B^2$ has determinant $(-3)^2$, which is positive.`],
      [r`18`, r`This uses $\det(A)$. The inverse contributes $\tfrac{1}{2}$ instead of 2.`],
      [r`$-3$`, r`This doubles $-3$ instead of squaring it. $B^2$ is $B$ times $B$.`],
    ]),
    checkpoint("permutations", r`Which sign does the term $a_{12}a_{21}a_{34}a_{43}$ have in a $4 \times 4$ determinant?`, [
      [r`Plus`, r`The permutation swaps 1 with 2, and 3 with 4. Two swaps are even.`],
      [r`Minus`, r`One swap gives a minus sign. Here there are two.`],
      [r`It depends on the entries`, r`The entries decide the value of the term, but the sign in front depends only on the permutation.`],
      [r`The term does not appear`, r`It uses each row and each column exactly once, so it does.`],
    ]),
    checkpoint("row-operations", r`$A$ is $2 \times 2$ with $\det(A) = 3$. What is $\det(2A)$?`, [
      [r`12`, r`Both columns are doubled, so areas grow by $2^2 = 4$.`],
      [r`6`, r`This would be right for one doubled row. $2A$ doubles both.`],
      [r`9`, r`This is $\det(A)^2 = \det(A^2)$. Doubling a matrix is not squaring it.`],
      [r`3`, r`The picture gets larger, so its area cannot stay the same.`],
    ], { isSynthesis: true }),
    checkpoint("multiplicativity", r`$\det(A) = 1$ and $\det(B) = 1$ for two $2 \times 2$ matrices. What is $\det(A + B)$?`, [
      [r`It cannot be determined from this`, r`With $A = B = I$ it is 4. With $A = I$ and $B = -I$ it is 0.`],
      [r`2`, r`Determinants multiply, but they do not add.`],
      [r`1`, r`This is $\det(AB)$.`],
      [r`4`, r`This is one possible value, for $A = B = I$. Other matrices give other values.`],
    ], { isSynthesis: true }),
    checkpoint("signed-area", r`$A$ is $3 \times 3$ and $\det(A) = 0$. What is certain?`, [
      [r`The columns are dependent`, r`The box between them is flat, so one column lies in the span of the others.`],
      [r`One column is $\mathbf{0}$`, r`That is one way to get 0, but dependent columns without any zero do it too.`],
      [r`Two columns are parallel`, r`Not necessarily. Three vectors in one plane are enough.`],
      [r`$A\mathbf{x} = \mathbf{b}$ has no solution`, r`It has none for some $\mathbf{b}$, and infinitely many for others.`],
    ], { isSynthesis: true }),
  ],
};
