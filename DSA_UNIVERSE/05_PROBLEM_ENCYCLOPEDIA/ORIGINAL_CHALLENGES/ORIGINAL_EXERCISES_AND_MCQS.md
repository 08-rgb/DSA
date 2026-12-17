# Original MCQs, Debugging Challenges & Tiered Projects

## Sample Diagnostic MCQs (With Distractor Rationales)
1. **Dynamic Array Growth:** *A dynamic array grows by adding a fixed `+1000` slots whenever full. What is the amortized cost of `n` consecutive appends?*
   - A) $O(1)$ — *Distractor: confuses additive growth with geometric growth.*
   - **B) $O(n)$ per append ($O(n^2)$ total)** — *Correct! Resizes occur every 1000 elements, copying $1000 + 2000 + \dots + n = \Theta(n^2)$ total elements.*
   - C) $O(\log n)$ — *Distractor: conflates binary splitting with linear steps.*
2. **Dijkstra Negative Edge:** *Why does standard Dijkstra fail when an edge has weight `-5`?*
   - **Correct:** Once a vertex is popped and marked settled, Dijkstra assumes no longer-prefix path can later shrink its distance — an invariant violated by negative edges.

## Tiered Capstone Projects
- **Beginner:** Build a Generic Dynamic Array & Ring Buffer with empirical resize-factor benchmarking (`1.125x` vs `1.5x` vs `2.0x`).
- **Intermediate:** Build an $O(1)$ LRU + LFU Cache Simulator and a B-Tree Key-Value Store on fixed 4 KB byte pages.
- **Advanced:** Build a Mini HNSW Vector Search Index in Python/Rust and measure Recall@10 vs. QPS across `efSearch` values.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for original exercises and MCQs. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
