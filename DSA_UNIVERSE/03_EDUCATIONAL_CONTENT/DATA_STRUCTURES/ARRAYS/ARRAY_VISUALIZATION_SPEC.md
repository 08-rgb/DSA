# Arrays — Visualization Engine Specification (`VIZ-ARRAY-MEMORY-001`)

- **Engine Type:** `LinearMemoryEngine` (reusable across Arrays, Circular Buffers, Heaps, Hash Tables, Prefix Sums).
- **State Schema:** `{ baseAddr: number, strideBytes: 1|4|8, cacheLineBytes: 64, capacity: number, size: number, cells: (number|null)[], activeIndex: number|null, shiftingIndices: number[], l1Hits: number, l1Misses: number }`.
- **Controls:** `Step Back`, `Play/Pause`, `Step Forward`, `Reset`, `Speed (0.5x–4x)`, `Prediction Mode Toggle`, `Failure Mode Toggle (Left-to-Right Overwrite Bug)`.
- **Animation Timing:** Cell write pulse `180ms ease-out`; shift slide `260ms cubic-bezier(0.22, 1, 0.36, 1)`; reallocation block fade-in `320ms`. Under `prefers-reduced-motion: reduce`, all motion durations collapse to `0ms` with instant state highlight transitions.
- **Color-Independent Encoding:** Active cell uses thick solid border + icon badge (`★`), shifted cells use diagonal hatch pattern + directional arrow, cache misses display an explicit `MISS` pill label alongside amber tint.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Arrays visualization specification. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
