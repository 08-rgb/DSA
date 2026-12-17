# Detailed Phase-by-Phase Task Specifications

Every phase breaks into atomic, verifiable tasks with explicit inputs, expected outputs, tests, and completion evidence:

- **Phase 0 Tasks (`T0.1`–`T0.3`):** Initialize Astro/React/TS workspace; build `scripts/validate-content.ts` checking JSON schemas, unique IDs, valid edge endpoints, and acyclic `prerequisites.json`; wire GitHub Actions CI. *Evidence:* Green CI run on `11_STRUCTURED_DATA/*.json`.
- **Phase 1 Tasks (`T1.1`–`T1.4`):** Generate `tokens.css` from `design-tokens.json`; build `LayoutShell`, `ModeSwitcher`, `ContextualPreviewDrawer`, `SynchronizedCodePanel`, `AnalogyBreakpointCard`, `EvidenceTierBadge`. *Evidence:* Storybook/component gallery passing axe-core in Light & Dark modes.
- **Phase 2 Tasks (`T2.1`–`T2.3`):** Implement static routes for all 23 page types; integrate MiniSearch + Pagefind into `Cmd/Ctrl+K`; build `KnowledgeGraphExplorer` with prerequisite path highlighting. *Evidence:* Search resolves aliases (`BIT` → `Fenwick Tree`) in `< 30ms`.
- **Phase 3 Tasks (`T3.1`–`T3.7`):** Build & unit-test all 7 pure-TS deterministic engines (`LinearMemoryEngine` through `ComplexityPlotter`) with `Step[]` output, PredictionGate, Failure Mode loop-guard, and ARIA live narration. *Evidence:* 100% unit test pass on edge cases (empty array, negative edges, overflow).
- **Phase 4 Tasks (`T4.1`–`T4.8`):** Assemble and verify each of the 8 flagship interactive lessons end-to-end against their acceptance criteria (starting with `DS-ARRAY-001`). *Evidence:* Playwright E2E verifying Discovery → Reference mode switch and lab interactions across desktop/tablet/mobile.
- **Phase 5 Tasks (`T5.1`–`T5.3`):** Build Problem Encyclopedia, Independent Challenge Mode (tags hidden by default), Trapping Rain Water interactive visualizer, and MCQ/Debug assessment engine. *Evidence:* Verified 4-tier hint ladder and zero tag leakage in Challenge Mode.
- **Phase 6 Tasks (`T6.1`–`T6.3`):** Build Engineering Case Study pages with 3-depth toggles, People/Org/Paper directories, and Interactive Historical Timeline (1959–2026). *Evidence:* All outbound primary source URLs verified and evidence-tier pills rendered.
- **Phase 7 Tasks (`T7.1`–`T7.3`):** Render all remaining domain catalog pages, Optional Learning Path lenses, and IndexedDB Personal Collections with JSON export/import. *Evidence:* Completing `ALG-SEARCH-BINARY-001` marks it mastered on Arrays, Searching, and Path views simultaneously.
- **Phase 8 Tasks (`T8.1`–`T8.3`):** Execute all educational code snippets against test runners to upgrade `reviewed_unexecuted` → `verified_executed`; run full Lighthouse + axe-core + responsive visual audit; tag `v1.0.0`.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for detailed phase specifications. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
