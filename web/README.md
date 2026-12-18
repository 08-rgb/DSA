# DSA Universe — Production Web Implementation

*Never stop asking why.*

Static-first SSG implementation of the V10 research package: Astro 5 + React 19 islands +
TypeScript strict, compiled from the checksum-verified `DSA_UNIVERSE/` archive.

## Quick start

```bash
cd web
npm install
npm run dev        # predev compiles registries + content, then serves http://localhost:4321
npm test           # vitest: engine traces + registry/doc integrity gates
npm run validate   # standalone registry validator (IDs, refs, DAG, control bytes)
npm run build      # full SSG (≈870 pages, ~6 s)
```

## Architecture

```
web/
├── scripts/
│   ├── core.mjs          # load → validate → markdown/KaTeX compile → emit
│   ├── compile.mjs       # full generation into src/generated/ (gitignored)
│   └── validate.mjs      # integrity gate, exit 0 = clean
├── src/
│   ├── generated/        # registries.json, docs/*.json, tokens.css (build artifacts)
│   ├── engines/          # PURE deterministic step-trace generators (no DOM)
│   ├── components/
│   │   ├── ui/           # palette, mode switcher, theme, hints, collections…
│   │   ├── labs/         # React renderers binding Step[] to SVG
│   │   └── graph/        # ego-centric knowledge graph
│   ├── lib/              # typed registry accessors, docs glob, search index
│   ├── layouts/          # BaseLayout (header/footer/palette)
│   └── pages/            # all 23 spec routes + /source/<path> viewer
└── tests/                # vitest suites (engines, registry, doc compilation)
```

Key invariants (enforced in CI-able scripts):

- **Archive is read-only source of truth** — `scripts/compile.mjs` refuses to emit when
  validation fails; `tools/repair_v10_latex.py` is the only sanctioned content repair path
  and it re-checksums `PACKAGE_MANIFEST_SHA256.txt`.
- **Engines are pure** — `src/engines/*` return `Step[]` from inputs only; labs are thin
  renderers (frontend-architecture rule from `09_TECHNICAL_ARCHITECTURE/FRONTEND_ARCHITECTURE.md`).
- **Honest badges** — maturity, verification status and judge verdicts come from the
  registries, never from presentation logic.
- **Interaction contracts** — step forward/back, play (1200 ms ÷ speed), reset, Space/←/→/R,
  aria-live narration, `prefers-reduced-motion` (see
  `08_INTERACTIVE_EXPERIENCES/INTERACTION_SPECIFICATIONS/DETAILED_INTERACTION_CONTRACTS.md`).

Deviations from the recommended stack are recorded in [`docs/ADR-001-stack-decisions.md`](docs/ADR-001-stack-decisions.md).

## Routes (23-page spec + source viewer)

`/` · `/search` · `/explore` · `/topics/:slug` · `/topics/:slug/:sub` · `/algorithms` ·
`/algorithms/:slug` · `/structures` · `/math` · `/graph` · `/papers` · `/engineering` ·
`/cases/:id` · `/people` · `/organizations` · `/timeline` · `/problems` · `/problems/:id` ·
`/problems/:id/solutions` · `/labs` · `/collections` · `/paths` · `/ai` · `/frontier` ·
`/source/<archive-path>`
