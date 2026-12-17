# Arrays — Website Presentation & Visual Design Specification

## 1. Visual Identity & Token Overrides

- **Base System:** Inherits all surface, ink, border, spacing, and typography tokens from `11_STRUCTURED_DATA/design-tokens.json`.
- **Local Chapter Accent Override:**
  - Light mode `--accent-chapter`: `#2563EB` (Cobalt Blueprint); subtle tint `--accent-chapter-soft`: `#EFF6FF`.
  - Dark mode `--accent-chapter`: `#60A5FA`; subtle tint `--accent-chapter-soft`: `#172554`.
- **Visual Metaphor:** Precision architectural drafting grid behind memory-address cells (subtle 1px grid at 4% opacity).

## 2. Page Layout & Section Hierarchy (Top to Bottom)

1. **Top Utility Bar (Sticky, 56px):** Breadcrumb (`Explore / Data Structures / Arrays`), Universal Search trigger (`Cmd/Ctrl+K`), Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), Theme Toggle.
2. **Hero Header (Max-width 1120px, centered):** Canonical ID badge (`DS-ARRAY-001`), H1 title ("Arrays"), subtitle, prerequisite pill bar (`CPU & Memory Hierarchy`, `Asymptotic Analysis`), estimated exploration depth indicator.
3. **Chapter Opening Panel:** Full-bleed editorial card featuring the 10,000-Photograph Mystery (`STORY-PHOTO-001`) with an optional toggleable stick-figure sketch and a direct "Skip to Reference Summary" anchor.
4. **Interactive Array Memory Lab (Split 60/40 Desktop):** Left 60%: Interactive byte-address memory canvas & cache-line visualizer (`VIZ-ARRAY-MEMORY-001`). Right 40%: Live formula panel, operation buttons (`Access`, `Append`, `Insert`, `Resize`), and step-by-step narration.
5. **Core Technical Exposition (68ch reading column + margin rail):** Variants comparison table, amortized potential proof (KaTeX), and expandable "Why Hardware Caches Love Arrays" callout.
6. **Multi-Language & API Tabs:** Synchronized language tabs (`Python`, `C++`, `Java`, `Rust`, `JS/TS`, `Go`) with Shiki syntax highlighting and complexity badges per method.
7. **Analogies Carousel / Accordion:** Cards showing *Mapping* on the left and a red-tinted *Where It Breaks* warning box on the right.
8. **Algorithm Ecosystem & Curated Problems Grid:** Interactive filterable cards linking to canonical `ALG-*` and `PROB-*` records (clicking opens Contextual Preview Drawer or full page).
9. **Engineering Museum Footer Band:** CPython `listobject.c` and OpenJDK `Arrays.sort` case study cards with verified source links and evidence-tier pills.
10. **Chapter-Ending "Next Curiosity" Bridge:** Interactive prediction card inviting the learner to solve middle-insertion cost → launches `DS-LINKED-LIST-001` (Linked Lists).

## 3. Component States

- **Hover:** Cards elevate `1px` with border shifting from `--border-subtle` to `--accent-chapter`.
- **Focus:** `2px solid var(--focus-ring)` with `2px` offset on all interactive controls.
- **Loading:** Skeleton shimmer matching exact card/canvas dimensions to keep CLS `< 0.05`.
- **Empty / Error:** Invalid index input in Memory Lab triggers non-blocking inline error banner (`role="alert"`) explaining bounds (`0 <= i < size`) without resetting lab state.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Arrays page design specification. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
