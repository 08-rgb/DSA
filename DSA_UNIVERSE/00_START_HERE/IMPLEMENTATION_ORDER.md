# Recommended Implementation Order

**Checkpoint status.** The sections below describe the inherited plan or V3 snapshot. For current maturity, evidence and open requirements, use the [research report](../FINAL_RESEARCH_AND_QUALITY_REPORT.md) and [unit progress registry](../11_STRUCTURED_DATA/research-progress.json). Implementation order remains provisional until research sign-off.

This sequence minimizes rework by establishing the canonical content graph and design system before building interactive visualizers and domain pages. The implementing model may refine or parallelize phases where advantageous.

## Step-by-Step Build Sequence

1. **Phase 0 — Foundation & Content Validation Pipeline (`M0`)**
   - Initialize repository, TypeScript strict config, linting, formatting, and CI.
   - Implement the canonical content validator CLI that parses `11_STRUCTURED_DATA/*.json` and Markdown frontmatter, verifies unique IDs, checks all internal references, and asserts that `prerequisites.json` is a valid DAG.
2. **Phase 1 — Design System & Theme Infrastructure (`M1`)**
   - Compile `11_STRUCTURED_DATA/design-tokens.json` into CSS custom properties (`light` and `dark` themes, chapter accent variables, fluid typography, spacing, reduced-motion tokens).
   - Build core accessible UI primitives: Layout Shell, Editorial Prose container, Mode Switcher (Discovery / Reference / Engineering / Research), Code Panel (Shiki + synchronized line highlighting), Math Renderer (KaTeX), Callout/Analogy Cards, and Contextual Preview Drawer.
3. **Phase 2 — Universal Search, Navigation & Knowledge Graph Core (`M2`)**
   - Build the static-first routing layer (`/explore`, `/topics/:slug`, `/algorithms/:slug`, `/problems/:slug`, `/cases/:slug`, `/people/:slug`, `/papers/:slug`, `/graph`).
   - Index all canonical entities, aliases, and APIs into the client-side search index (`Cmd/Ctrl+K` command palette).
   - Render the interactive Knowledge Graph Explorer with prerequisite path highlighting and neighborhood filtering.
4. **Phase 3 — Core Visualization Engines & Interactive Labs (`M3`)**
   - Implement reusable, config-driven visualization engines: `LinearMemoryEngine`, `PointerGraphEngine`, `TreeHeapEngine`, `GraphTraversalEngine`, `DPTableEngine`, `MatrixTilingEngine`, and `ComplexityPlotter`.
   - Wire up the Prediction-Before-Reveal controller, step/back/play/pause/speed controls, ARIA live narration, and reduced-motion state transitions.
5. **Phase 4 — Flagship Showcase Units (`M4`)**
   - Ship the 8 fully authored flagship lessons end-to-end: Arrays (including Memory Lab), Linked Lists, Binary Search, Recursion, Dijkstra's Algorithm, Dynamic Programming, Segment Trees, and LLM Infrastructure (HNSW + FlashAttention/PagedAttention).
6. **Phase 5 — Problem Encyclopedia & Assessment Engine (`M5`)**
   - Build the Problem Explorer, Independent Challenge Mode (hidden tags), progressive hint ladder, multi-solution comparator, and interactive MCQ/debugging/prediction widgets.
7. **Phase 6 — Engineering Museum, Research Library & Timeline (`M6`)**
   - Build Case Study pages, Source-Code Archaeology viewers (with evidence-tier badges), Contributor & Organization directories, and the Interactive Historical Timeline (1959–2026).
8. **Phase 7 — Broad Domain Rollout & Personal Collections (`M7`)**
   - Render all remaining 11-domain catalog pages, optional Learning Path lenses, and local-first Personal Collections (bookmarks, notes, canonical mastery tracking via IndexedDB).
9. **Phase 8 — Accessibility, Performance, Security Audit & Launch (`M8`)**
   - Run automated Playwright + axe-core WCAG 2.2 AA audits, Lighthouse CI performance checks (LCP < 1.8s, CLS < 0.05), cross-viewport visual verification (desktop/tablet/mobile), and final content integrity sign-off.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for recommended implementation order. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations in an architecture decision record (ADR) and explain why the new approach is better.
