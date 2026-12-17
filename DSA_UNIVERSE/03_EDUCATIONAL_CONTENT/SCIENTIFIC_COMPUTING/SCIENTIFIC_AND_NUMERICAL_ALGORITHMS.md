# Scientific, Geometric & Bioinformatics Computing (`TOP-SCIENTIFIC-001`)

**Canonical ID(s):** `TOP-SCIENTIFIC-001` | **Route:** `/domains/scientific`  
**Chapter Accent Override:** Light `#047857` / Dark `#34D399` (inherits all base tokens from `11_STRUCTURED_DATA/design-tokens.json`)

## Educational Specification
Numerical Stability & Conditioning (pivoting in Gaussian elimination, Newton–Raphson convergence, Runge–Kutta ODEs); Computational Geometry (Graham Scan & Andrew's Monotone Chain Convex Hull $O(n \log n)$, Bentley–Ottmann Sweep Line, Voronoi Diagrams & Delaunay Triangulation, Point-in-Polygon); Bioinformatics (Needleman–Wunsch global & Smith–Waterman local sequence alignment DP, FM-Index / Burrows–Wheeler genome indexing, De Bruijn assembly graphs).

## Website Presentation, Visual & Interaction Specification
- **Page Layout:** Editorial 68ch primary reading column with sticky prerequisite pill bar, Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), inline KaTeX derivations, and canonical backlink drawer.
- **Interactive Experience:** Interactive **Convex Hull Graham Scan Stepper** with orientation cross-product test (`CCW / CW / Collinear`) highlighted live on every triple of points.
- **Responsive & Accessibility:** Desktop 60/40 lab split collapses to vertical stack on Tablet (`768–1279px`) and touch-friendly (`>=44px` controls) card flow on Mobile (`<768px`). Full keyboard navigation, color-independent pattern/label encodings, ARIA live step narration, and `prefers-reduced-motion` instant state transitions.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Scientific, Geometric & Bioinformatics Computing. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
