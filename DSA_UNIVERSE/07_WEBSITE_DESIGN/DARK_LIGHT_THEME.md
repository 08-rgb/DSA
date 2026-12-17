# Dark & Light Theme Architecture

- Respects `prefers-color-scheme` on first visit; explicit user toggle overrides and persists in `localStorage` with an inline pre-hydration `<script>` preventing Flash of Unstyled Content (FOUC).
- All SVGs, stick figures, diagrams, and KaTeX math consume CSS custom properties (`var(--ink-primary)`, `var(--surface-card)`, `var(--accent-chapter)`) rather than hardcoded black/white fills.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for dark and light theme system. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
