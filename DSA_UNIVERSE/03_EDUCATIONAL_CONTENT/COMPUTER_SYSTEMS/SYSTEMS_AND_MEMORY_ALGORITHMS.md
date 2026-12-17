# Computer Systems & External-Memory Algorithms (`TOP-SYSTEMS-CACHE-001`)

**Canonical ID(s):** `TOP-SYSTEMS-CACHE-001` | **Route:** `/systems/computer-systems`  
**Chapter Accent Override:** Light `#475569` / Dark `#94A3B8` (inherits all base tokens from `11_STRUCTURED_DATA/design-tokens.json`)

## Educational Specification
Cache-Aware vs. Cache-Oblivious algorithms (Frigo et al. — recursive matrix transpose & funnelsort optimal across *all* cache levels without knowing block size $B$); External-Memory Merge Sort ($O(\frac{N}{B} \log_{M/B} \frac{N}{B})$ I/Os); Memory Allocators (Buddy System, Slab/Slub, jemalloc/mimalloc size classes); Data Compression (Huffman greedy prefix codes, LZ77/LZ78/LZW, Burrows–Wheeler Transform + Move-to-Front, Arithmetic Coding).

## Website Presentation, Visual & Interaction Specification
- **Page Layout:** Editorial 68ch primary reading column with sticky prerequisite pill bar, Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), inline KaTeX derivations, and canonical backlink drawer.
- **Interactive Experience:** Interactive **Cache-Oblivious Matrix Transpose Visualizer** comparing naive row/col loops against recursive divide-and-conquer tiling across simulated L1/L2 cache sizes.
- **Responsive & Accessibility:** Desktop 60/40 lab split collapses to vertical stack on Tablet (`768–1279px`) and touch-friendly (`>=44px` controls) card flow on Mobile (`<768px`). Full keyboard navigation, color-independent pattern/label encodings, ARIA live step narration, and `prefers-reduced-motion` instant state transitions.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Computer Systems & External-Memory Algorithms. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
