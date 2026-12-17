# Arrays — Responsive Layout Specification

| Viewport | Breakpoint | Layout Structure | Visualization Behavior | Navigation & Touch |
| :--- | :--- | :--- | :--- | :--- |
| **Desktop** | `>= 1280px` | 12-column grid; 68ch reading column + 280px right outline/margin rail; 60/40 split for Memory Lab | Full horizontal 16-cell memory strip + live formula & cache-miss side panel | Sticky top bar + collapsible left encyclopedia drawer |
| **Tablet** | `768px – 1279px` | 8-column grid; single main column (max 720px); margin rail collapses into inline expandable pills | Memory Lab stacks vertically (Canvas top, Controls + Narration bottom) | Sticky top bar; horizontal scrollable language tabs |
| **Mobile** | `< 768px` | 4-column fluid stack (`16px` gutter); zero horizontal page overflow | Memory strip becomes smoothly horizontally scrollable with sticky index ruler and pinch/zoom fit; all buttons `>= 44×44px` | Bottom-anchored floating lab control bar when Memory Lab is in viewport |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Arrays responsive layout specification. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
