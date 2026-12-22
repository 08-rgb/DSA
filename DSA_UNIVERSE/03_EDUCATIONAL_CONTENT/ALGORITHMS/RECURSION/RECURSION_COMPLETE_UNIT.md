# Recursion — Call Stacks, Induction & the Leap of Faith (`PARADIGM-RECURSION-001`)

## The Tower of Hanoi: Recurrence & the Recursive Leap of Faith

Given $n$ disks of distinct sizes stacked on Peg A, move all disks to Peg C using auxiliary Peg B, never placing a larger disk atop a smaller one. Instead of micromanaging individual moves for $n=64$, trust the **Recursive Leap of Faith**:

1. Move the top $n-1$ disks from A → B (using C).
2. Move the largest disk $n$ from A → C (1 move).
3. Move the $n-1$ disks from B → C (using A).

Recurrence: $T(n) = 2T(n-1) + 1,\; T(0) = 0 \implies T(n) = 2^n - 1$.

## Mental Model: Recursion = Mathematical Induction + Hardware Call Stack

- **Base Case:** Halts descent (equivalent to the base case of induction). Missing or unreachable base case causes `StackOverflowError` / segmentation fault.
- **Inductive Hypothesis (Leap of Faith):** Assume the recursive call returns the exact answer for strictly smaller inputs under a well-founded ordering.
- **Hardware Reality (Call Stack Frames):** Every active call pushes a stack frame (parameters, local variables, return address). Maximum simultaneous stack depth equals the **height** of the recursion tree, *not* its total node count (e.g., naive `fib(n)` has $O(\phi^n)$ nodes but only $O(n)$ stack depth!).

## Tail Recursion & Production Compilers

When the recursive call is the very last operation, compilers (GCC `-O2`, Rust/LLVM, Scheme) can reuse the current stack frame in $O(1)$ space. CPython intentionally omits Tail Call Optimization to preserve complete stack traces.

## Recurrence Analysis (Master Theorem & Recursion Trees)

For $T(n) = a T(n/b) + f(n)$ with $a \ge 1, b > 1$ and critical exponent $c_{\text{crit}} = \log_b a$:

1. $f(n) = O(n^{c_{\text{crit}} - \epsilon}) \implies T(n) = \Theta(n^{c_{\text{crit}}})$ (leaves dominate).
2. $f(n) = \Theta(n^{c_{\text{crit}}} \log^k n) \implies T(n) = \Theta(n^{c_{\text{crit}}} \log^{k+1} n)$ (balanced across levels).
3. $f(n) = \Omega(n^{c_{\text{crit}} + \epsilon})$ + regularity $\implies T(n) = \Theta(f(n))$ (root dominates).

## Interactive Exploration: Recursion Tree vs. Call Stack

The lab contract pairs two synchronized views for `VIZ-REC-CALLSTACK-001`:

- **Dual canvas:** the recursion tree grows and collapses on the left while the hardware call stack pushes and pops frames — parameters, locals and return values — on the right.
- **Naive `fib(6)` vs. memoized `fib(6)`:** redundant subtrees (`fib(3)`, `fib(2)`) light up, motivating Dynamic Programming (`PARADIGM-DP-001`) visually.
- **Break the base case:** remove `if n <= 1` and watch the call-stack meter climb until a controlled simulated `StackOverflowError` triggers at depth 12.

---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Recursion complete unit. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
