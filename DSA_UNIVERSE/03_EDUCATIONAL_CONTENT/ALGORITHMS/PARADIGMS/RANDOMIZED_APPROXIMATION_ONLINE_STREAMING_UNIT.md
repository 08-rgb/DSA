# Randomized, Approximation, Online, and Streaming Algorithms

**Canonical ID:** `PARADIGM-RAND-APPROX-ONLINE-001` | **Phase:** D | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)

## 1. Randomized Algorithms: Las Vegas vs. Monte Carlo
- **Las Vegas:** Always returns the **exact right answer**; runtime is random (e.g., Randomized QuickSort, Treaps).
- **Monte Carlo:** Runs in **deterministic bounded time**; small tunable error probability $\epsilon$ (e.g., **Miller–Rabin Primality Test** with error $\le 4^{-k}$ after $k$ rounds, **Karger's Random Contraction Min-Cut**). Repeating an independent Monte Carlo trial with success probability $p$ just $O(\frac{1}{p}\ln(1/\delta))$ times drives failure below $\delta$.

## 2. Approximation Algorithms (Beating NP-Hardness with Provable Ratios)
When $P \neq NP$ blocks exact polynomial solutions, an $\alpha$-approximation algorithm guarantees $\text{ALG} \le \alpha \cdot \text{OPT}$ on **every** input:
- **2-Approximation for Unweighted Vertex Cover:** Repeatedly pick any uncovered edge $(u, v)$, add *both* endpoints to the cover, and remove incident edges. Because the chosen edges form a matching of size $k$, any optimal cover must pick $\ge k$ vertices, while we picked $2k \le 2 \cdot \text{OPT}$.
- **Metric TSP:** MST-doubling gives a 2-approximation; **Christofides' Algorithm (1976)** adds a minimum-weight perfect matching on odd-degree MST vertices to achieve a **1.5-approximation**.

## 3. Online Algorithms & Competitive Analysis (Acting Without Knowing the Future)
- **Ski Rental Problem:** Renting costs \$1/day; buying costs \$$B$. Without knowing how many days you will ski, buying on day $B$ guarantees a **2-competitive** deterministic ratio (and randomized threshold achieves $\frac{e}{e-1} \approx 1.58$-competitive!). Directly models cloud auto-scaling, TCP spin-vs-block mutexes, and cache eviction.
- **Paging / Cache Eviction:** **Belady's MIN** (evict page used farthest in the future) is offline optimal; **LRU** and **FIFO** are $k$-competitive for cache size $k$ (and no deterministic online paging algorithm can beat $k$).

## 4. Streaming Algorithms (One Pass, Sub-Linear Memory)
- **Reservoir Sampling (Vitter, 1985):** Selects a **perfectly uniform random sample of size $k$** from an unknown-length stream in $O(n)$ time and $O(k)$ memory: keep the first $k$ items, then for item $i > k$, replace a random slot in `[0, k-1]` with probability $k / i$.
- **Verified Execution:** `test_30_randomized_approx_streaming` verifies Miller–Rabin primality, 2-Approx Vertex Cover validity & bound, and Reservoir Sampling uniformity.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`) and "Try to Break It" counterexample toggle.
- **Visuals & Micro-Interactions:** Step-by-step interactive SVG trace animators, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX equation tooltips, and multi-language code panels (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark theme tokens; WCAG 2.2 AA contrast, keyboard step controls, `prefers-reduced-motion` support, and graceful loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
