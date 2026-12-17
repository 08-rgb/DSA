# Concrete Event-to-State Interaction Contracts

Every interactive control across DSA Universe obeys deterministic contracts:
- **Button Click (`Step Forward` / `Step Back`):** Increments/decrements `stepIndex` within `[0, trace.length - 1]`; pauses auto-play; updates visual canvas, code line highlight, variable table, and `aria-live` text synchronously in `< 16ms`.
- **Input Change (Array/Graph/Target Edit):** Validates against safe deterministic limits (e.g., `N <= 64` for visual labs, `N <= 20` nodes for graphs); recomputes trace array deterministically; resets `stepIndex = 0`; shows inline `role="alert"` message on invalid input without losing prior valid state.
- **Animation Start (`Play`):** Advances `stepIndex` on a `setInterval` scaled by `speed` (`1200ms / speed`); automatically transitions to `Paused` at final step.
- **Experiment Failure (`Failure Mode`):** Runs deterministic buggy trace; detects infinite loops via visited-state cycle check (`maxSteps = 50`) and displays explicit `"Loop Detected / Invariant Violated"` callout with `"Show Repair"` button.
- **Hint Request:** Reveals exactly one tier of the 4-level hint ladder per click; never auto-reveals the full solution.
- **Reveal Solution:** Prompts confirmation only in Independent Challenge Mode; unlocks multi-approach solution tabs and complexity comparison.
- **Open Related Concept & Return:** Clicking any inline canonical badge opens `ContextualPreviewDrawer` while preserving parent scroll position; pressing `Escape` or `"Return"` closes drawer and restores exact focus to the triggering link.
- **Keyboard & Reduced Motion:** `Space` toggles Play/Pause, `ArrowLeft`/`ArrowRight` steps trace, `R` resets, `Cmd/Ctrl+K` opens search; under `prefers-reduced-motion: reduce`, transitions execute in `0ms`.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Concrete Event-to-State Interaction Contracts. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
