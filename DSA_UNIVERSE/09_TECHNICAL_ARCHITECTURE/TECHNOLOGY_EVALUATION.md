# Technology Alternatives Evaluation

| Concern | Evaluated Options | Selected Recommendation | Rationale |
| :--- | :--- | :--- | :--- |
| **Web Framework** | Astro + React Islands vs. Next.js App Router vs. SvelteKit | **Astro + React Islands** (Next.js App Router viable alternative) | Zero JS shipped for static prose pages; interactive labs hydrate lazily on visibility (`client:visible`), guaranteeing sub-1.8s LCP. |
| **Content Layer** | MDX + JSON Registries vs. Headless CMS vs. SQL DB | **Git-versioned MDX + Typed JSON (`11_STRUCTURED_DATA/`)** | Single Source of Truth, PR-reviewable diffs, zero runtime DB latency or hosting cost, build-time DAG validation. |
| **Math & Code** | KaTeX + Shiki (build-time) vs. MathJax + Prism (client) | **KaTeX + Shiki at build time** | Zero client-side syntax/math layout shift (CLS = 0) and minimal JS payload. |
| **Search** | Pagefind / MiniSearch (static) vs. Algolia / Meilisearch | **Pagefind (full-text) + MiniSearch (structured aliases/IDs)** | Instant offline-capable client-side search with zero ongoing server cost. |
| **Visualizations** | React + SVG/Canvas + D3-force vs. Three.js | **SVG (memory/trees/diagrams) + HTML5 Canvas (large graph explorer)** | Crisp vector accessibility (ARIA roles on SVG elements) with smooth 60fps Canvas fallback for >100 graph nodes. |
| **Code Execution** | Mandatory Backend Sandbox vs. Optional Client Pyodide/WASM | **Zero mandatory server execution; optional client-side WASM (Pyodide)** | Deterministic visual labs require no execution server; optional Pyodide avoids remote RCE security surface and cloud compute costs. |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Technology Alternatives Evaluation. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
