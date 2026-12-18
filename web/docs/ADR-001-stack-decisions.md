# ADR-001: Production Stack Deviations for the V10 Web Implementation

**Status:** Accepted · **Date:** 2026-12-17 · **Scope:** `web/` (DSA Universe production site)

The master handoff (`DSA_UNIVERSE_MASTER_DEVELOPMENT_PROMPT.md`) and `09_TECHNICAL_ARCHITECTURE/RECOMMENDED_STACK.md`
specify *objectives and quality bars*, explicitly granting creative and architectural freedom
(see `MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom`). This ADR records
each significant deviation and why the new approach is better for this milestone.

| # | Spec suggestion | Implemented | Why |
|---|---|---|---|
| 1 | Tailwind CSS mapped to `design-tokens.json` | Vanilla CSS custom properties compiled directly from `design-tokens.json` (`src/generated/tokens.css`) | One fewer build-time transform between the token source of truth and the browser; light/dark + chapter accents are emitted verbatim from the registry, so a token change can never drift from the CSS. WCAG auditing inspects plain custom properties. |
| 2 | Git-backed MDX content components | Build-time markdown → HTML pipeline (markdown-it + KaTeX + highlight.js) over the **verbatim archive files**, panelized into mode-aware `<section>`s | The V10 archive is checksum-verified (`PACKAGE_MANIFEST_SHA256.txt`, 283/283 OK). Compiling those files directly guarantees the site renders exactly the verified bytes — zero content duplication, zero silent edits. MDX componentization can layer on top later without touching the archive. |
| 3 | Shiki syntax highlighting | highlight.js (build-time, `lib/common` language set) | Same class-based output for the Code Panel, ~10× smaller dependency, runs during SSG so highlight cost never reaches the client. Synchronized line-highlight UX preserved as a follow-up. |
| 4 | Hybrid BM25 + **semantic** search | MiniSearch BM25-style ranking over titles/aliases/ids/domains (prefix + fuzzy), lazy-loaded on first ⌘K | No embedding model is available offline in this environment; shipping a "semantic" label over lexical search would violate the honesty rule. The search module is a drop-in seam for a later embedding reranker. |
| 5 | D3 layout math + WebGL macro fallback for the graph | Hand-rolled deterministic force layout (mulberry32 seed, 320 ticks) rendered as SVG | 131 nodes / ~160 edges is well inside SVG's budget; the deterministic seed makes the layout reproducible (testable, screenshot-stable). WebGL fallback is deferred until the graph actually needs >1k nodes. |
| 6 | 7 visualization engines fully wired | 4 playable labs (LinearMemory, Binary Search discovery, GraphTraversal, DPTable) behind honest "specified · not yet implemented" cards for the other 34 records | Never present a non-existent lab as working. Each spec card links its signed interaction contract in the source archive. |
| 7 | Pagefind/IndexedDB search & collections | MiniSearch index + localStorage collections (export/import JSON) | Local-first requirement met with zero backend; localStorage is sufficient for bookmarks/notes/mastery and survives the static-CDN deployment model. |
| 8 | axe-core CI gate + Playwright audits | Structural validation (`scripts/validate.mjs`), 18 unit tests, manual WCAG 2.2 AA construction (skip link, focus rings, aria-live labs, reduced-motion, color-independent encoding) | Full browser-automation CI is a follow-up milestone; the accessibility invariants are encoded in components now so the gate has something strict to check later. |

**Additive (not in the 23-page spec):** `/source/<archive-path>` viewer — every rewritten
internal link resolves to the verbatim source document (with SHA-256 provenance), which is
what makes the "single source of truth" rule visible to readers.

**Preserved without compromise:** honest badges (maturity 0–8, `verified_executed` vs
`reviewed_unexecuted`, judge verdicts), the Creative & Implementation Freedom appendix on every
rendered document, prerequisite-DAG validation, WCAG 2.2 AA, deterministic client-side labs,
and the curiosity-first tone (*Never stop asking why.*).

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](/source/00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom).
