# Curated CSES Problems (`PROB-CSES-2169`)

- **CSES 2169 — Nested Ranges Count** ([Problem Link](https://cses.fi/problemset/task/2169)): Given $n \le 2\cdot 10^5$ intervals $[x_i, y_i]$ ($1 \le x < y \le 10^9$), count for each interval how many other intervals it contains and how many contain it.
  - **Discovery:** Sort by $x$ ascending, tie-breaking by $y$ descending. Coordinate-compress $y$ values into $[1, n]$. Sweep right-to-left with a **Fenwick Tree (`DS-TREE-FENWICK-001`)** to count contained intervals; sweep left-to-right to count containing intervals → $O(n \log n)$.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for curated CSES problems. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
