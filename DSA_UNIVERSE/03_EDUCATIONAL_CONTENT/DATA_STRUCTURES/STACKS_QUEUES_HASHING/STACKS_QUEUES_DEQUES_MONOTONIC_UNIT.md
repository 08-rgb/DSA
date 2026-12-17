# Stacks, Queues, Deques, Monotonic Stacks, and Monotonic Queues

**Canonical ID:** `DS-STACK-QUEUE-MONO-001` | **Phase:** B | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)

## 1. Guided Discovery: From $O(n^2)$ "Next Greater Element" to Amortized $O(n)$ Monotonic Stacks
Imagine standing in a line of buildings of heights `[2, 1, 5, 6, 2, 3]` and asking for each building: *which is the first taller building to my right?*
- **Naive Attempt ($O(n^2)$):** From each index $i$, scan $j = i+1 \dots n-1$ until `h[j] > h[i]`.
- **The Hidden Observation:** If building $j$ is taller than building $i$ ($i < j$), then building $i$ can **never** be the answer for any building to the left of $i$? No—rather, once building $j$ resolves building $i$, building $i$ is **completely finished** and never needs to be inspected again! Maintain a stack of unresolved indices whose heights are **strictly decreasing** from bottom to top. When a new taller element arrives, pop and resolve every smaller index on top of the stack.
- **Amortized Proof:** Every index is pushed **at most once** and popped **at most once** $\implies \le 2n$ operations $\implies \Theta(n)$ total time!

## 2. Monotonic Queue — Sliding Window Maximum in $O(n)$
Given an array of length $n$ and window width $k$, find the maximum of every contiguous subarray of length $k$ (LeetCode 239 / CSES).
- **Naive:** $O(nk)$ scanning each window; **Heap / Balanced BST:** $O(n \log k)$.
- **Monotonic Deque ($O(n)$):** Maintain indices in a deque with **decreasing values**:
  1. Pop from **back** while `arr[dq[-1]] <= arr[i]` (an older, smaller element can never win while `arr[i]` is in the window!).
  2. Push `i` to **back**.
  3. Pop from **front** if `dq[0] <= i - k` (expired outside window).
  4. Front `arr[dq[0]]` is the exact window maximum.

## 3. Core Implementations & Engineering Applications
- **Call Stack & Expression Parsing:** Shunting-Yard algorithm (Dijkstra, 1961) converts infix math to Reverse Polish Notation in $O(n)$ using an operator stack.
- **Circular Queue / Lock-Free Ring Buffer:** Single-Producer Single-Consumer (SPSC) lock-free ring buffers power high-frequency trading engines and Linux kernel `io_uring` submission/completion queues.
- **Monotonic Stack in Production:** Largest Rectangle in Histogram (LeetCode 84) generalizes to Maximal Rectangle in binary image segmentation and DP convex-hull / stock-span analytics.

## 4. Curated Problems & Verified Implementations
- **LeetCode 84 — Largest Rectangle in Histogram:** Maintain an increasing monotonic stack of bar indices; when a shorter bar arrives, the popped bar's maximal width extends between the new stack top and the current index (`verified_executed` in `test_22_monotonic_stack_and_queue`).
- **LeetCode 239 — Sliding Window Maximum:** Differential-tested across 40 randomized arrays against $O(nk)$ brute force (`verified_executed` in `test_22_monotonic_stack_and_queue`).
- **Counterexample / Common Mistake:** Forgetting to store **indices** (storing values instead) breaks window-expiration checks when duplicate values exist!
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Uses shared DSA Universe reading shell (`--surface-canvas`, `--font-serif-body`, `--font-mono-code`), left collapsible section outline, top sticky breadcrumb + instant `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; progressive hint reveal buttons (`Hint 1 -> Hint 2 -> Full Solution`) preventing accidental spoilers.
- **Visuals & Micro-Interactions:** Interactive inline SVG diagrams with play/pause/step controls, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira") highlighting pitfalls, KaTeX math panels with hover-to-define variable tooltips, and syntax-highlighted multi-language code tabs (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop ($\ge 1280\text{px}$), 2-column tablet ($768\text{--}1279\text{px}$), single-column stacked mobile ($< 768\text{px}$); full light/dark design tokens; WCAG 2.2 AA contrast ($\ge 4.5:1$), full keyboard navigation, `prefers-reduced-motion` static fallback, skeleton loaders, and graceful offline error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
