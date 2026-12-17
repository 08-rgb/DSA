# When is an answer close enough?

**Units:** MATH-BISECTION-ROOT-001 and MATH-REDUCTION-DIRECTION-001. **Display:** [Numerical Bracket and Reduction laboratories](../../08_INTERACTIVE_EXPERIENCES/RESEARCH_LABS.md).

A visitor adjusts a heater while watching the difference between measured and target temperature. One dial setting leaves the chamber cold; another overheats it. Can they reduce uncertainty without knowing the slope? If the temperature response is continuous, an interval whose endpoints have opposite signs contains a root. At each midpoint, keep the side that brackets zero. Every completed iteration halves the bracket, bounding midpoint error by half the new width in exact arithmetic. Opposite signs are sufficient even in a nonmonotone interval, but they give no promised choice among multiple roots. An even-multiplicity root may never change sign. A discontinuous jump can change sign without any root.

```{.python #PY-BRACKET-001}
import math


def root_bracket(f, lo, hi, steps):
    if not (math.isfinite(lo) and math.isfinite(hi) and lo <= hi
            and isinstance(steps, int) and steps >= 0):
        raise ValueError("finite ordered bounds and nonnegative integer steps required")

    def evaluate(x):
        value = f(x)
        if not math.isfinite(value):
            raise ValueError("nonfinite function value")
        return value

    flo, fhi = evaluate(lo), evaluate(hi)
    if flo == 0:
        return lo, lo
    if fhi == 0:
        return hi, hi
    if (flo > 0) == (fhi > 0):
        raise ValueError("endpoints must bracket a sign change")
    for _ in range(steps):
        mid = lo * 0.5 + hi * 0.5
        if not lo < mid < hi:
            break
        value = evaluate(mid)
        if value == 0:
            return mid, mid
        if (flo > 0) == (value > 0):
            lo, flo = mid, value
        else:
            hi = mid
    return lo, hi
```

A returned singleton is a zero of the evaluated function. If evaluation itself rounds a nonzero quantity to zero, the mathematical root still needs an error analysis. Direct multiplication to compare signs can underflow. The midpoint expression avoids overflow on extreme opposite-sign endpoints; adjacent floats can stall the loop, so report the actual width and budget. At most two initial calls plus one per iteration, with constant auxiliary state. Newton's method can converge quadratically near a smooth simple root, but its first step can leave the bracket or divide by a zero derivative. Safeguarded solvers combine steps with brackets. For $f(x)=x^2-2$ on $[1,2]$, two updates give $[1.25,1.5]$.

In linear systems, a tiny residual $b-A\hat{x}$ can hide large solution error when $A$ is ill conditioned. From $A(x-\hat{x})=r$, taking norms yields $\|x-\hat{x}\|\le\|A^{-1}\|\|r\|$. Gaussian elimination with pivoting solves square systems via LU. Orthogonal QR is useful for least squares and avoids squaring the condition number as normal equations do in the 2-norm. Cholesky exploits symmetric positive definite structure, while SVD makes near-null directions explicit. Conjugate gradient builds Krylov-space iterates for SPD operators, using matrix-vector products rather than dense factors, and benefits from good preconditioning. Inspect SciPy 1.15.1's `cg` contract for its linear operator interface and stopping test. Integration has the parallel question of estimating error from bounded smoothness or refinement. An unresolved sharp peak can evade a sampled rule.

For constrained optimization, a feasible point is a choice; a dual bound is a certificate. In max form $\max c^Tx$ with $Ax\le b$ and $x\ge0$, a nonnegative $y$ satisfying $A^Ty\ge c$ gives $c^Tx\le y^TAx\le y^Tb$. Equality is a certificate of optimality. Simplex moves between bases and can take exponentially many steps for some pivot rules. Interior-point methods move through an interior approximation to optimality. Convexity makes local optima globally optimal under the corresponding hypotheses. Integer feasibility can break the continuous relaxation's exactness. In branch-and-cut, add valid inequalities to tighten bounds and branch on choices still unresolved.

## What kind of difficulty is this?

A museum asks whether three badge colors suffice for a conflict graph. Checking proposed colors is linear in the vertices and edges, but a check does not supply a coloring. For any graph $G$, construct a SAT variable $x_{vc}$ for each vertex and color. Require at least one color per vertex, forbid every pair of colors at a vertex and forbid matching colors on each edge. Any legal coloring satisfies the clauses. Any satisfying assignment contains exactly one color per vertex and no edge conflict. The translation has linear size for three fixed colors. Thus a polynomial-time SAT solver would give a polynomial-time coloring solver. To prove a new problem hard, reduce a known hard problem **to** it. Reversing the arrow only supplies an upper relationship.

A Turing machine formalizes effective computation. Decidability asks whether a machine always halts with the right answer. The halting contradiction assumes a decider, builds a program that loops exactly when the decider says it halts on itself, then runs that program on itself. P and NP concern polynomial time and polynomial verification respectively, assuming standard encodings. co-NP consists of complements of NP languages. PSPACE permits polynomial working space, with depth-first reuse of branches on appropriate problems. EXPTIME bounds deterministic exponential time. Class inclusions can be known while equality remains unresolved. A small integer written in binary has logarithmic input length, so a loop linear in its value need not be polynomial.

Parameterized complexity isolates a parameter $k$, with FPT time $f(k)n^c$ for a fixed $c$. Vertex cover branches on the endpoints of an uncovered edge, so the recursion has at most $2^{k+1}-1$ nodes with direct graph checks. A 2-approximation picks both endpoints of each edge in a maximal matching: every optimal cover needs one vertex per disjoint edge. Parametrization and approximation answer different questions. In communication complexity, split inputs between parties and count transmitted bits; a streaming state passed across a cut can act as a message, turning communication lower bounds into space lower bounds. Randomized classes, PCP, and sublinear testing need dedicated theorem-level expansion.

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
