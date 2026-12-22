# Advanced Data Structures & Probabilistic Models (`DS-SKIPLIST-001, DS-BLOOM-001, DS-PERSISTENT-001`)

**Canonical ID(s):** `DS-SKIPLIST-001, DS-BLOOM-001, DS-PERSISTENT-001` | **Route:** `/topics/advanced-structures`  
**Chapter Accent Override:** Light `#0284C7` / Dark `#38BDF8` (inherits all base tokens from `11_STRUCTURED_DATA/design-tokens.json`)

## Skip Lists

Skip Lists (Pugh 1990, $O(\log n)$ expected, used in Redis `zskiplist` & RocksDB memtables).

## Bloom & Quotient Filters

Bloom Filters (Bloom 1970, zero false negatives, tunable false positives $p \approx (1 - e^{-kn/m})^k$), Cuckoo & Quotient Filters.

## Streaming Sketches, Persistent & Succinct Structures

Streaming Sketches (Count-Min Sketch, HyperLogLog cardinality estimation in $O(\log \log n)$ bits); Persistent Data Structures (path-copying persistent segment trees, fat nodes); Succinct Rank/Select & Wavelet Trees; van Emde Boas ($O(\log \log U)$) & Fusion Trees; Lock-Free CAS Structures & CRDTs.

## Website Presentation, Visual & Interaction Specification
- **Page Layout:** Editorial 68ch primary reading column with sticky prerequisite pill bar, Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), inline KaTeX derivations, and canonical backlink drawer.
- **Interactive Experience:** Interactive **Bloom Filter Bit-Array Lab** where learners tune bit-array size $m$ and hash count $k$, insert keys, and empirically observe false-positive rates match Bloom's 1970 formula; plus a Skip List Coin-Flip Level Visualizer.
- **Responsive & Accessibility:** Desktop 60/40 lab split collapses to vertical stack on Tablet (`768–1279px`) and touch-friendly (`>=44px` controls) card flow on Mobile (`<768px`). Full keyboard navigation, color-independent pattern/label encodings, ARIA live step narration, and `prefers-reduced-motion` instant state transitions.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Advanced Data Structures & Probabilistic Models. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
