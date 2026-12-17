# Frontend Architecture

Strict separation between: `src/content/` (canonical data), `src/engines/` (pure deterministic TypeScript step-trace generators with 100% unit test coverage, zero DOM coupling), `src/components/ui/` (accessible design-system primitives), and `src/components/labs/` (thin React renderers binding `Step[]` to SVG/Canvas).
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Frontend Architecture. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
