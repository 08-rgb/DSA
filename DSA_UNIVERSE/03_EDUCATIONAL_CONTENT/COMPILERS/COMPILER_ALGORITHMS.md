# Compiler & Runtime Algorithms (`TOP-COMPILERS-001`)

**Canonical ID(s):** `TOP-COMPILERS-001` | **Route:** `/systems/compilers`  
**Chapter Accent Override:** Light `#7E22CE` / Dark `#C084FC` (inherits all base tokens from `11_STRUCTURED_DATA/design-tokens.json`)

## Educational Specification
Lexical Analysis (Thompson NFA construction → Subset Construction DFA → Hopcroft DFA minimization); Parsing (Recursive Descent LL(k), LR(1)/LALR shift-reduce, Earley/CYK $O(n^3)$ CFG parsing); Intermediate Representation (AST, Control Flow Graph, Dominator Trees, Static Single Assignment SSA); Data-Flow Analysis (Liveness fixed-point iteration on lattices); Register Allocation (Chaitin–Briggs Graph Coloring on interference graphs); Garbage Collection (Tri-color Mark-and-Sweep, Generational Copying, Reference Counting + Cycle Detection).

## Website Presentation, Visual & Interaction Specification
- **Page Layout:** Editorial 68ch primary reading column with sticky prerequisite pill bar, Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), inline KaTeX derivations, and canonical backlink drawer.
- **Interactive Experience:** Interactive **Interference Graph Register Allocator**: learners simplify and color a 6-variable liveness graph with $K=3$ registers, seeing exactly when a spill to stack memory becomes unavoidable.
- **Responsive & Accessibility:** Desktop 60/40 lab split collapses to vertical stack on Tablet (`768–1279px`) and touch-friendly (`>=44px` controls) card flow on Mobile (`<768px`). Full keyboard navigation, color-independent pattern/label encodings, ARIA live step narration, and `prefers-reduced-motion` instant state transitions.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Compiler & Runtime Algorithms. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
