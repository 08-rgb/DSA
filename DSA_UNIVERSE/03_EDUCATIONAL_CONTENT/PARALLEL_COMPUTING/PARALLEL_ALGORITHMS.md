# Parallel Algorithms & Work-Span Theory (`TOP-PARALLEL-001`)

**Canonical ID(s):** `TOP-PARALLEL-001` | **Route:** `/systems/parallel`  
**Chapter Accent Override:** Light `#C2410C` / Dark `#FB923C` (inherits all base tokens from `11_STRUCTURED_DATA/design-tokens.json`)

## Educational Specification
Work ($T_1$) and Span/Depth ($T_\infty$) model; Brent's Theorem ($T_p \le T_1/p + T_\infty$); Parallel Prefix Sum (Blelloch Scan: up-sweep reduce + down-sweep distribute in $O(n)$ work, $O(\log n)$ span); Parallel Merge Sort ($O(n \log n)$ work, $O(\log^3 n)$ or $O(\log^2 n)$ span); Work-Stealing Deques (Chase–Lev); Lock-Free Compare-And-Swap (CAS) & ABA Problem mitigation.

## Website Presentation, Visual & Interaction Specification
- **Page Layout:** Editorial 68ch primary reading column with sticky prerequisite pill bar, Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), inline KaTeX derivations, and canonical backlink drawer.
- **Interactive Experience:** Interactive **Blelloch Parallel Prefix Scan Visualizer** illustrating both up-sweep and down-sweep binary tree passes across 8 parallel lanes.
- **Responsive & Accessibility:** Desktop 60/40 lab split collapses to vertical stack on Tablet (`768–1279px`) and touch-friendly (`>=44px` controls) card flow on Mobile (`<768px`). Full keyboard navigation, color-independent pattern/label encodings, ARIA live step narration, and `prefers-reduced-motion` instant state transitions.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Parallel Algorithms & Work-Span Theory. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
