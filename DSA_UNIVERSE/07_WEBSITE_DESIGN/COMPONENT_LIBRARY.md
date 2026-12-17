# Core Component Library Specification

Every component must implement all 7 interaction states: `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`, and `error/empty`.

1. **CommandPalette (`Cmd/Ctrl+K`):** Instant fuzzy search across all canonical IDs, titles, aliases, APIs, problems, people, and papers; keyboard arrow selection + `Enter` navigation.
2. **ModeSwitcher:** Segmented control (`Discovery` | `Reference` | `Engineering` | `Research`) persisted in `localStorage` and URL `?mode=reference`.
3. **ContextualPreviewDrawer:** Right-hand slide-over (`480px` desktop, bottom sheet mobile) allowing learners to inspect a referenced prerequisite, algorithm, or problem without losing scroll position, with a 1-click "Return to Previous Topic" stack.
4. **SynchronizedCodePanel:** Shiki-highlighted multi-language tabs (`Python`, `C++`, `Java`, `Rust`, `JS/TS`, `Go`) with active execution line highlight bound to visualization step state + Copy button + `reviewed_unexecuted` / `verified_executed` status pill.
5. **PredictionGateCard:** Locks next animation step until learner selects a prediction or clicks "Reveal Directly".
6. **AnalogyBreakpointCard:** Two-column card pairing *How It Maps* (neutral surface) with *Where It Breaks* (amber/red subtle border).
7. **EvidenceTierBadge:** Semantic pill (`Verified Implementation`, `Documented Decision`, `Educational Simplification`, `Hypothetical`) with tooltip linking to `RESEARCH_METHODOLOGY.md`.
8. **LabControlBar:** `Step Back`, `Play/Pause`, `Step Forward`, `Reset`, `Speed`, `Failure Mode` toggle, and live ARIA step narrator.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for component library. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
