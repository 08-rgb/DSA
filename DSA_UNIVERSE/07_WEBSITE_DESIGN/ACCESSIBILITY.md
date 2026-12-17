# Accessibility Specification (WCAG 2.2 AA)

1. **Semantic Landmarks:** `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`, single `<h1>` per page, and "Skip to Main Content" link.
2. **Keyboard Parity:** 100% of interactive labs, tabs, modals, and Knowledge Graph nodes are operable via `Tab`, `Shift+Tab`, `Arrow` keys, `Space`, `Enter`, and `Escape`.
3. **ARIA Live Step Narration:** Every visualization updates an `aria-live="polite"` region describing each step in plain English (e.g., `"Comparing midpoint index 4 value 36 with target 72; discarding indices 0 through 4"`).
4. **Textual Equivalents:** Every diagram and graph provides a collapsible structured text/table equivalent.
5. **Contrast & Target Size:** All body text `>= 7:1` (AAA target, AA floor `4.5:1`), UI controls `>= 3:1`, touch targets `>= 44×44px`.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for accessibility specification. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
