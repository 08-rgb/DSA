# Arrays — Interactive Memory & Cache Lab Specification (`VIZ-ARRAY-MEMORY-001`)

## 1. Educational Objective

Let learners *see* physical memory addresses, byte strides, dynamic reallocation copies, and 64-byte CPU cache-line hits vs. misses — transforming abstract Big-O into concrete hardware intuition.

## 2. Visual Canvas & State Model

- **Memory Strip:** Horizontal bank of byte-addressed cells starting at configurable base address (default `0x1000`), grouped into translucent **64-byte cache-line brackets**.
- **Formula Bar (Live Synchronized):** Displays `addr(A[i]) = 0x1000 + i × stride_bytes` updating in real time as the learner hovers or clicks any index.
- **Type Selector:** `int8 (1B)`, `int32 (4B)`, `float64 (8B)`, `PyObject* pointer (8B)` — visibly changes cell widths and how many elements fit per 64-byte cache line.
- **Row-Major vs. Column-Major 2D Mode:** A $6 \times 6$ matrix paired with its flattened 1D RAM strip; learners run "Row-by-Row Sum" vs. "Column-by-Column Sum" and watch the live **L1 Cache Miss Counter** diverge.

## 3. Concrete Interaction Contracts

- **Click `Append(val)`:** If `size < capacity`, highlights slot `size`, computes `base + size * stride`, writes `val` (`ops += 1`). If `size == capacity`, prompts learner: *"Buffer full! Predict how many element copies are needed for a 1.5x vs 2.0x resize"*, allocates a new memory block at `0x2000`, animates element-by-element copy, marks old block freed, and updates amortized cost chart.
- **Click `Insert(index, val)`:** Animates right-to-left shifting from `size - 1` down to `index` so learners see *why* shifting left-to-right would overwrite data (also testable in **Failure Mode** toggle!).
- **Keyboard & Accessibility:** Arrow keys traverse indices; `Enter` inspects address formula; ARIA `aria-live="polite"` announces `"Index 3 at address 0x100C, cache line 0, L1 hit"`. Under `prefers-reduced-motion: reduce`, copy animations snap directly to post-state with highlighted diff badges.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Array Memory Lab specification. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
