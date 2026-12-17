# Master Project Specification

This specification unifies all mandatory requirements from `00_START_HERE/ORIGINAL_MASTER_PROMPT.md` and the Handoff Instructions into a single authoritative reference.

## 1. Non-Negotiable Core Principles

1. **Single Source of Truth (SSOT):** Write once, reference anywhere, update once, reflect everywhere. Every topic, data structure, algorithm, variant, API, math concept, story, analogy, visualization, problem, solution, paper, person, organization, and engineering case has one stable canonical ID (e.g., `DS-ARRAY-001`, `ALG-SEARCH-BINARY-001`, `CASE-REDIS-QUICKLIST-001`).
2. **Dual Educational + Design Coupling:** Every educational content specification defines *both* what to teach (narrative, guided discovery, math, proofs, code, analogies, failures, engineering cases, problems) *and* how to present and interact with it on the website (layout, visual tokens, local overrides, responsive behavior, concrete interaction contracts, accessibility).
3. **Curiosity-First Pedagogy with Reference Escape Hatch:** Major units open with a human problem, puzzle, or engineering mystery before formal terminology. Experienced readers can jump directly to *Reference Mode* (definitions, invariants, complexity, code, APIs) in one click.
4. **Research Integrity & Source Honesty:** Never fabricate citations, quotes, benchmarks, historical attributions, or online judge verdicts. Classify every engineering claim into one of six evidence tiers: `verified_implementation`, `documented_decision`, `technical_inference`, `educational_simplification`, `hypothetical`, or `unverified_gap`.
5. **Knowledge Graph vs. Prerequisite DAG Separation:** Conceptual relationships (`uses`, `alternative-to`, `generalization-of`, `shares-analogy-with`, etc.) may form rich cycles; `prerequisite-of` / `depends-on` edges must form a strictly validated Directed Acyclic Graph (DAG).
6. **Inclusive, Culturally Varied Storytelling:** Draw analogies and scenarios from everyday life worldwide (including Indian contexts such as railway networks, kirana/warehouse inventories, library registers, and family photo archives) without stereotyping or assuming personal life circumstances.
7. **Deterministic Client-Side Simulation First:** Interactive laboratories must operate deterministically in the browser with zero mandatory backend execution server. Optional sandboxed code execution (e.g., WebAssembly/Pyodide) is evaluated separately from core visual labs.
8. **Accessibility & Performance as Architectural Invariants:** WCAG 2.2 AA compliance, full keyboard navigation, ARIA live step narration, `prefers-reduced-motion` support, color-independent visual encoding, and sub-2-second LCP on standard broadband.
9. **Creative & Implementation Freedom:** Every specification establishes objectives and quality bars, never rigid mechanical scripts. The implementing model is explicitly empowered to improve architecture, layouts, visualizers, and pedagogy while preserving accuracy, relationships, and scope.

## 2. Scope Boundaries & Transparency

DSA Universe covers 11 interconnected domains (expanded into 21 directory modules in `03_EDUCATIONAL_CONTENT/`), from CPU/memory foundations and core data structures to distributed systems, GPU computing, LLM infrastructure, quantum algorithms, and the open research frontier. Complete coverage of every algorithm ever published is impossible; therefore, every domain carries an explicit status (`fully_authored_showcase`, `comprehensive_overview`, `structured_catalog`, `planned_expansion`) tracked in `02_KNOWLEDGE_ARCHITECTURE/COVERAGE_MATRIX.md` and `12_QUALITY_AND_VERIFICATION/COVERAGE_REPORT.md`.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for master project specification. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations in an architecture decision record (ADR) and explain why the new approach is better.
