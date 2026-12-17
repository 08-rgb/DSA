# Classical Artificial Intelligence Search & Planning (`TOP-AI-SEARCH-001`)

**Canonical ID(s):** `TOP-AI-SEARCH-001` | **Route:** `/ai/classical-ai`  
**Chapter Accent Override:** Light `#4338CA` / Dark `#818CF8` (inherits all base tokens from `11_STRUCTURED_DATA/design-tokens.json`)

## Educational Specification
Uninformed Search (BFS, DFS, Uniform-Cost Search, Iterative Deepening DFS); Heuristic Search (A* admissibility & consistency — Hart, Nilsson & Raphael 1968, IDA*, Beam Search); Adversarial Game Search (Minimax, Alpha–Beta Pruning reducing $O(b^d)$ to $O(b^{d/2})$ under optimal move ordering, Monte Carlo Tree Search / UCT balance of exploration vs. exploitation); Constraint Satisfaction (Arc Consistency AC-3, MRV backtracking); Bayesian Networks & MCMC Sampling.

## Website Presentation, Visual & Interaction Specification
- **Page Layout:** Editorial 68ch primary reading column with sticky prerequisite pill bar, Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), inline KaTeX derivations, and canonical backlink drawer.
- **Interactive Experience:** Interactive **Alpha–Beta Pruning Tree Explorer** where pruned branches cross out dynamically with live `[alpha, beta]` interval bounds.
- **Responsive & Accessibility:** Desktop 60/40 lab split collapses to vertical stack on Tablet (`768–1279px`) and touch-friendly (`>=44px` controls) card flow on Mobile (`<768px`). Full keyboard navigation, color-independent pattern/label encodings, ARIA live step narration, and `prefers-reduced-motion` instant state transitions.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Classical Artificial Intelligence Search & Planning. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
