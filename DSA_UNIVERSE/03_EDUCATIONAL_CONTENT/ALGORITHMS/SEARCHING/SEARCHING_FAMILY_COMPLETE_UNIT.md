# The Searching Family — Linear, Jump, Exponential, Interpolation, Fibonacci, and Predicate Search

**Canonical ID:** `ALG-SEARCH-FAMILY-001` | **Phase:** C | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)

## 1. Guided Discovery: Why Binary Search Isn't Always Optimal
Suppose you are looking up "Sharma" in a 1,000-page printed directory. Do you open exactly to page 500? No—you estimate that "S" is roughly 75% of the way through and jump straight to page 750! Conversely, what if you are searching an **unbounded sorted stream** whose length $n$ is unknown, or merging two sorted posting lists where one list has 5 items and the other has 5,000,000 items? Standard binary search needs `hi = n` upfront and wastes probes far from index 0. Each member of the searching family solves a distinct physical or information-theoretic constraint:

| Algorithm | Precondition | Worst-Case Time | Expected / Special Case | Engineering Niche |
|---|---|---|---|---|
| **Linear Search** | None | $O(n)$ | $O(n)$ (SIMD vectorized) | Tiny arrays ($n \le 32$) or unsorted data |
| **Jump Search** | Sorted array | $O(\sqrt{n})$ (step $\lfloor \sqrt{n} \rfloor$) | $O(\sqrt{n})$, only jumps forward | Tape/sequential storage where backward seeks are costly |
| **Exponential (Galloping) Search** | Sorted (even unbounded!) | $O(\log i)$ where $i$ is target index | Beats binary search when $i \ll n$ | **TimSort** galloping merge, Lucene posting-list intersection |
| **Interpolation Search** | Sorted + **uniformly distributed** keys | $O(n)$ (exponentially skewed data!) | **$O(\log \log n)$**! | Uniform numeric timestamps, phone books, column stores |
| **Fibonacci Search** | Sorted array | $O(\log n)$ | Uses **addition/subtraction only** (no division) | Legacy/embedded CPUs without fast divider; cache-friendly unequal splits |
| **Binary Search on Answer** | Monotonic predicate $P(x)$ | $O(\log(\text{range}) \cdot T_P)$ | Converts optimization into decision | Scheduling, load balancing, aggressive cows, shipping capacity |

## 2. Interpolation Search Formula & Adversarial Counterexample
Estimates probe position linearly:
$$\text{pos} = \text{lo} + \left\lfloor \frac{(x - A[\text{lo}]) \cdot (\text{hi} - \text{lo})}{A[\text{hi}] - A[\text{lo}]} \right\rfloor.$$
- **Why it is $O(\log \log n)$ on uniform data:** Error shrinks like $\sqrt{n}$ per step: $n \to n^{1/2} \to n^{1/4} \to \dots \to 1$ in $\log_2 \log_2 n$ steps (at $n = 10^9$, $\log_2 \log_2(10^9) \approx 5$ probes!).
- **Counterexample (Adversarial Skew):** On $A = [1, 2, 4, 8, \dots, 2^{n-1}]$ searching for $x = 2^{n-2}$, interpolation probes near the bottom repeatedly and degrades to $\Theta(n)$! Production engines guard this with **Quadratic Binary Search** (interpolating once, then alternating binary steps).

## 3. Curated Problem & Verified Solution: CSES / USACO "Factory Machines" (Binary Search on Answer)
- **Problem:** Given $n$ machines where machine $i$ takes $k_i$ seconds per product, find the minimum time $T$ to produce at least $t$ products in parallel.
- **Monotonic Predicate:** `can_make(T) = sum(T // k_i for k_i in k) >= t`. Notice `False, False, ..., True, True`!
- **Verified Implementation:** `test_24_search_family_suite` verifies Exponential Search, Interpolation Search (with bounds guard), and Binary Search on Answer across randomized and skewed inputs.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`) and "Try to Break It" counterexample toggle.
- **Visuals & Micro-Interactions:** Step-by-step interactive SVG trace animators, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX equation tooltips, and multi-language code panels (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark theme tokens; WCAG 2.2 AA contrast, keyboard step controls, `prefers-reduced-motion` support, and graceful loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
