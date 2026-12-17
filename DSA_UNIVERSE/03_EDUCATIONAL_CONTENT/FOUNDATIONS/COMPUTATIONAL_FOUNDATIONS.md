# Computational Foundations — CPU, Memory, Complexity & Models (`TOP-MEMORY-HIERARCHY-001`)

**Canonical IDs:** `TOP-MEMORY-HIERARCHY-001`, `MATH-ASYMPTOTIC-001` | **Route:** `/topics/foundations`  
**Chapter Accent Override:** `--accent-foundations` (`#334155` light / `#94A3B8` dark — Slate Blueprint)

## Educational Specification
- **Opening Mystery:** Why can a theoretically $O(n)$ algorithm run 15x faster than another $O(n)$ algorithm on identical hardware? Because modern CPUs do not execute on an idealized flat-RAM tape — they execute through a steep latency pyramid: Registers (~0.3 ns) → L1 Cache (~1 ns, 32–64 KB) → L2 (~4 ns) → L3 (~15 ns) → Main DRAM (~60–100 ns) → NVMe SSD (~20–100 µs).
- **Data Representation:** Two's complement signed integers, IEEE-754 floating-point (sign, exponent, mantissa, catastrophic cancellation, `0.1 + 0.2 != 0.3`), UTF-8 variable-width Unicode encoding vs. fixed-width code points.
- **Memory Management:** Stack frames (LIFO, deterministic lifetime) vs. Heap allocation (`malloc`/free, fragmentation, ownership/borrowing in Rust, tracing Garbage Collection vs. Reference Counting in CPython).
- **Asymptotic & Amortized Analysis:** Formal definitions of $O, \Omega, \Theta, o, \omega$; worst/average/best case; Aggregate, Accounting, and Potential methods ($\hat{c}_i = c_i + \Phi(D_i) - \Phi(D_{i-1})$).
- **Computational Models:** RAM, Word-RAM ($w = \Omega(\log n)$ bit words), External-Memory / I/O Model (block size $B$, memory $M$), Cache-Oblivious Model, Cell-Probe Lower Bounds, PRAM.

## Website Presentation, Visual & Interaction Specification
- **Layout:** Interactive **Latency Pyramid Explorer** at top (log-scale bar comparison with real human-time analogies: 1 ns = 1 second, 100 ns DRAM = 1.6 minutes, 100 µs SSD = 1.1 days), followed by Complexity Growth Curve Lab (`VIZ-COMPLEXITY-001`) and IEEE-754 Bit Inspector.
- **Interactions:** Drag `n` slider ($10^1$ to $10^9$) in Complexity Lab to observe crossover points between $1000 n$, $n \log n$, and $n^2$; click individual IEEE-754 bits to flip sign/exponent/mantissa and watch the decoded decimal update live.
- **Accessibility & Responsive:** Log-scale chart provides a synchronized tabular view for screen readers; bit inspector supports keyboard arrow navigation across 32/64 bit cells.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Computational Foundations. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
