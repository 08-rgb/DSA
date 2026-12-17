# Master 9-Phase Development Roadmap

**Checkpoint status.** The sections below describe the inherited plan or V3 snapshot. For current maturity, evidence and open requirements, use the [research report](../FINAL_RESEARCH_AND_QUALITY_REPORT.md) and [unit progress registry](../11_STRUCTURED_DATA/research-progress.json). Implementation order remains provisional until research sign-off.

| Phase | Milestone | Objective | Primary Dependencies |
| :--- | :--- | :--- | :--- |
| **Phase 0** | `M0` Foundation | Repo setup, TypeScript strict, CI, and Canonical Content/DAG Validator CLI | `11_STRUCTURED_DATA/*.json` |
| **Phase 1** | `M1` Design System | Token CSS compiler, Light/Dark themes, core accessible UI primitives, KaTeX & Shiki | `07_WEBSITE_DESIGN/`, `design-tokens.json` |
| **Phase 2** | `M2` Core Navigation & Graph | Routing, Universal Search (`Cmd+K`), Encyclopedia Explorer, Knowledge Graph Explorer | `M0`, `M1`, `relationships.json` |
| **Phase 3** | `M3` Visualization Engines | 7 pure-TS deterministic trace engines + accessible SVG/Canvas renderers + Prediction/Failure labs | `M1`, `08_INTERACTIVE_EXPERIENCES/` |
| **Phase 4** | `M4` Flagship Lessons | Ship all 8 deep showcase lessons (Arrays 13-file, Linked Lists, Binary Search, Recursion, Dijkstra, DP, Segment Trees, LLM HNSW/FlashAttention) | `M2`, `M3`, `03_EDUCATIONAL_CONTENT/` |
| **Phase 5** | `M5` Problem Encyclopedia | Problem Explorer, Independent Challenge Mode, 4-step Hint Ladder, Multi-Solution Comparator, MCQs | `M2`, `M3`, `05_PROBLEM_ENCYCLOPEDIA/` |
| **Phase 6** | `M6` Engineering & Research | Verified Case Studies, Source Archaeology viewer, People/Org Directories, Paper Library, Timeline | `M2`, `06_ENGINEERING_ENCYCLOPEDIA/` |
| **Phase 7** | `M7` Full Domain Rollout & Collections | Remaining 13 domain modules, Optional Learning Paths, Local-First Personal Collections & Canonical Mastery | `M4`, `M5`, `M6` |
| **Phase 8** | `M8` Audit & Launch | Automated WCAG 2.2 AA (axe-core), Lighthouse budgets, cross-viewport E2E, code-execution verification, launch | All prior milestones |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for master development roadmap. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
