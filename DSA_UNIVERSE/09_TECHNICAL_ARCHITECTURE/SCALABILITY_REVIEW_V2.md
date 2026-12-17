# DSA Universe V2 — Technical Architecture & Scalability Review (100 to 10,000+ Topics)

## 1. Scaling Bottlenecks Identified in V1
V1's architecture works seamlessly for ~25–100 topics, but scaling to an unrestricted encyclopedia of **10,000+ interconnected computational topics** introduces five concrete engineering risks:
1. **Monolithic JSON Loading:** Shipping a single `topics.json` or `relationships.json` to the browser breaks down above ~2,000 entities ($> 5$ MB uncompressed).
2. **Client-Side Graph Rendering:** Force-directed SVG rendering stutters above ~300 visible nodes.
3. **Code Execution Security:** Running user-edited code in-browser or on servers requires strict sandboxing.
4. **Content Drift & Broken Math:** Manual Markdown edits can re-introduce malformed LaTeX, broken cross-references, or unverified claims.
5. **Search Latency:** Simple substring filtering fails across 10,000 multilingual/LaTeX-rich articles.

## 2. V2 Target Architecture for 10,000+ Topics
- **Content Layer (Git-Backed MDX + Typed Registry Compiler):** Author articles as modular MDX files with YAML frontmatter (`canonical_id`, `maturity_level`, `code_verification_status`, `source_ids`). A build-time compiler validates every link, LaTeX block, and schema field, emitting sharded JSON chunks by domain (`chunks/sorting.json`, `chunks/llm.json`) plus a compact SQLite/DuckDB artifact for server queries.
- **Rendering Layer (Hybrid SSG + On-Demand ISR):** Pre-render flagship Level 7–8 pages at build time; serve long-tail pages via Incremental Static Regeneration (ISR) with edge caching so build times stay $< 3$ minutes regardless of encyclopedia size.
- **Knowledge Graph Rendering:** Render ego-centric local neighborhoods (depth $\le 2$, $\le 60$ nodes) in crisp accessible SVG by default; switch to WebGL/Canvas (`Sigma.js` / `Deck.gl`) only when the user opens the full-universe macro map.
- **Sandboxed Interactive Execution:** Run Python/Rust/JS micro-labs **100% client-side inside WebAssembly WebWorkers** (Pyodide / QuickJS / WASM) with strict memory/CPU time limits—zero server RCE risk and $O(1)$ server cost per learner!
- **Hybrid Search Engine:** Combine BM25 lexical search (Meilisearch / Pagefind sharded WASM index) with pre-computed embedding search for conceptual queries ("how do databases avoid disk seeks?").
- **Automated CI Quality Gates (Mandatory Before Merge):**
  1. `0` unintended ASCII control characters (`[\x00-\x08\x0b\x0c\x0e-\x1f\t]`) in all `.md` and `.json` files.
  2. KaTeX dry-run parser check on all `$...$` and `$$...$$` math blocks.
  3. Automated execution of `code_verification/` test harnesses (`pytest` / `unittest`) asserting 100% pass for every `verified_executed` entity.
  4. Automated `axe-core` WCAG 2.2 AA audit on all page templates and visualizers.
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
