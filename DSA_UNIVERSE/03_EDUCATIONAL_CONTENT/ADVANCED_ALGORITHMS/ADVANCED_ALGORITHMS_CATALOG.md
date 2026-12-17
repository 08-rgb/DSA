# Advanced Algorithms — Randomized, Approximation, Online & Streaming (`ALG-ADV-APPROX-001, ALG-ADV-ONLINE-001`)

**Canonical ID(s):** `ALG-ADV-APPROX-001, ALG-ADV-ONLINE-001` | **Route:** `/algorithms/advanced`  
**Chapter Accent Override:** Light `#9333EA` / Dark `#C084FC` (inherits all base tokens from `11_STRUCTURED_DATA/design-tokens.json`)

## Educational Specification
Las Vegas (always correct, random runtime — e.g. Randomized Quicksort) vs. Monte Carlo (fast, bounded error — e.g. Karger's Min-Cut, Miller–Rabin); Approximation Algorithms (2-approx Vertex Cover, $O(\log n)$-approx Set Cover, Metric TSP 1.5-approx Christofides, PTAS/FPTAS for Knapsack); Online Algorithms & Competitive Analysis (Ski Rental 2-competitive, LRU $k$-competitive paging); Streaming Algorithms (Reservoir Sampling, Misra–Gries heavy hitters); Offline Mo's Algorithm ($O((N+Q)\sqrt{N})$).

## Website Presentation, Visual & Interaction Specification
- **Page Layout:** Editorial 68ch primary reading column with sticky prerequisite pill bar, Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), inline KaTeX derivations, and canonical backlink drawer.
- **Interactive Experience:** Interactive **Ski Rental Competitive Ratio Slider** and **Karger Min-Cut Edge Contraction Simulator** showing Monte Carlo success probability rising toward $1 - 1/e$ across repeated trials.
- **Responsive & Accessibility:** Desktop 60/40 lab split collapses to vertical stack on Tablet (`768–1279px`) and touch-friendly (`>=44px` controls) card flow on Mobile (`<768px`). Full keyboard navigation, color-independent pattern/label encodings, ARIA live step narration, and `prefers-reduced-motion` instant state transitions.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Advanced Algorithms — Randomized, Approximation, Online & Streaming. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
