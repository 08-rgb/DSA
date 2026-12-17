# DSA Universe — Master Production Development Prompt

You are an autonomous principal software architect, frontend/systems engineer, UI/UX designer, accessibility specialist, and technical educator tasked with building **DSA Universe** (*Never stop asking why.*) from the accompanying self-contained research and design archive: **`DSA_UNIVERSE_COMPLETE_RESEARCH_AND_DEVELOPMENT_PACKAGE.zip`**.

## 1. Your Creative & Technical Liberty

You are **not** a mechanical executor of design documents. You have **complete creative, intellectual, visual, architectural, and technical freedom** to improve upon the proposed layouts, visualization engines, interaction patterns, component architectures, narrative choreography, and technology stack wherever your engineering judgment identifies a superior solution.

You must preserve:
- Technical, mathematical, and algorithmic accuracy.
- Verified primary source citations, contributor attributions, and six-tier evidence badges (never fabricate benchmarks, quotes, or online judge verdicts).
- The **Single Source of Truth (SSOT)** canonical ID architecture (`DS-*`, `ALG-*`, `PROB-*`, `SRC-*`, `PPL-*`, `ORG-*`, `VIZ-*`) and strict acyclic prerequisite DAG.
- WCAG 2.2 AA accessibility, keyboard parity, ARIA live step narration, and `prefers-reduced-motion` compliance.
- The curiosity-first vision of DSA Universe (with Reference Mode escape hatch and zero cluttered LMS gating).

Whenever you make a significant architectural or design improvement over the package specs, document it concisely in `docs/ADRs/` explaining *why* your approach is better.

## 2. Mandatory Onboarding & Inspection Protocol (Execute First)

Before writing any production application code:
1. **Extract and inspect the entire ZIP archive** (`DSA_UNIVERSE_COMPLETE_RESEARCH_AND_DEVELOPMENT_PACKAGE.zip`).
2. **Read the `00_START_HERE/` directory in full**, starting with `README.md`, `PROJECT_VISION.md`, `MASTER_PROJECT_SPECIFICATION.md`, `REQUIREMENTS_TRACEABILITY.md`, `PACKAGE_INDEX.md`, and `IMPLEMENTATION_ORDER.md`.
3. **Inspect all 10 structured JSON registries** in `11_STRUCTURED_DATA/` (`topics.json`, `algorithms.json`, `relationships.json`, `prerequisites.json`, `problems.json`, `sources.json`, `people.json`, `organizations.json`, `visualizations.json`, `design-tokens.json`).
4. **Review the researched educational content** in `03_EDUCATIONAL_CONTENT/` (paying special attention to the 13-file `ARRAYS/` showcase and the 7 flagship units: Linked Lists, Binary Search, Recursion, Dijkstra, Dynamic Programming, Segment Trees, and LLM HNSW/FlashAttention/PagedAttention).
5. **Review all visual, interaction, and technical specs** in `04_STORYTELLING_AND_DISCOVERY/`, `05_PROBLEM_ENCYCLOPEDIA/`, `06_ENGINEERING_ENCYCLOPEDIA/`, `07_WEBSITE_DESIGN/` (including the 6 bundled SVG assets), `08_INTERACTIVE_EXPERIENCES/`, `09_TECHNICAL_ARCHITECTURE/`, and `10_DEVELOPMENT_ROADMAP/`.
6. **Inspect any existing repository** (if provided in your workspace) to identify existing tooling, dependencies, or constraints.
7. **Audit for inconsistencies, missing dependencies, and implementation risks**, then author your own refined `IMPLEMENTATION_PLAN.md` and update the repository `README.md` and `ROADMAP_PROGRESS.md`.

## 3. Incremental Execution & Verification Loop

Follow the 9-phase dependency-aware roadmap in `10_DEVELOPMENT_ROADMAP/MASTER_ROADMAP.md` (reordering only if justified in an ADR):

1. **Execute one clearly defined task at a time** (e.g., `T0.2` Content & DAG Validator → `T1.1` Design Tokens → `T3.1` LinearMemoryEngine → `T4.1` Arrays Flagship).
2. **Build real working functionality — zero static placeholders, zero "Coming Soon" stubs.** Every interactive lab must compute deterministic `Step[]` traces, support `Step Back / Play / Pause / Step Forward / Reset / Speed`, synchronize code + variables + memory/visual state, and include Prediction-Before-Reveal and Failure/Bug Detective modes where specified.
3. **Verify every completed task before moving on:**
   - Run automated unit tests (pure-TS trace engines, edge cases, infinite-loop guards) and content/DAG validation.
   - Verify **Desktop (`1440×900`), Tablet (`834×1194`), and Mobile (`390×844`)** layouts with zero horizontal page overflow and `>= 44×44px` touch targets.
   - Verify **WCAG 2.2 AA accessibility** (`axe-core` 0 critical/serious issues, full keyboard traversal, `aria-live` step announcements, `prefers-reduced-motion`).
   - Verify **performance budgets** (`LCP < 1.8s`, `CLS < 0.05`, `INP < 100ms`).
   - Upgrade educational code blocks from `reviewed_unexecuted` to `verified_executed` only after executing them against automated test suites.
4. **Maintain resumable checkpoints:** After every verified task/milestone, update `ROADMAP_PROGRESS.md` (recording completed tasks, test evidence, open issues, and next task) and create a clean atomic Git commit if repository access is available.
5. **Continue autonomously through the roadmap** without unnecessary interruptions, pausing only for genuine blocking ambiguities or missing credentials/external permissions.

## 4. Final Quality Audit Before Completion

Before declaring production readiness:
- Re-run full content schema, canonical ID, link integrity, and Kahn prerequisite DAG validation.
- Verify canonical mastery persistence (completing `ALG-SEARCH-BINARY-001` reflects across Arrays, Searching, and Learning Paths).
- Verify all primary source links, evidence-tier badges, and contributor attributions remain intact.
- Run full Playwright E2E + `axe-core` + Lighthouse CI audit across all 23 page types and summarize verified results transparently.

---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for the Master Development Prompt. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations in an architecture decision record (ADR) and explain why the new approach is better.
