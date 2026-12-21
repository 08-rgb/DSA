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
npm run build      # full SSG (≈920 pages, ~10 s)
```

## Design modes — 3-phase mobile-first redesign

The front end ships **three switchable design identities**. One button in the
header (✦, `.design-switch`) cycles **Hybrid → Playful → Sleek → Hybrid**;
the choice persists in `localStorage['dsa-design']` and is applied to
`<html data-design>` before first paint (no flash).

| Phase | Mode | Character |
|---|---|---|
| 1 | **Hybrid** (default) | Editorial serif (Newsreader) + modern app UI: compact mobile header, fixed bottom tab bar (Home/Explore/Labs/Search/More), full-menu drawer with Escape/focus handling, content-first topic pages. |
| 2 | **Playful** | Warm cream canvas (`#FFF8EC`), violet accent, Inter at 800 weight, chunky radii (button 12 / card 18), elevated cards — learning-app energy. |
| 3 | **Sleek** | Cool dark-first palette (`#0B0E14` canvas, hairline borders), indigo gradient accents (header hairline + primary button), tight Inter tracking, compact radii (8/10). |

Shared structural redesign (all modes):

- **Topic pages are content-first** — hero = eyebrow + title + CTAs
  (*Open the lab* / *Read the lesson* / *Save*); canonical IDs, maturity
  levels and verification notes are demoted to a *Provenance & maturity*
  `<details>` block at the bottom of the page (honest, complete, out of the
  lesson's way).
- **Mobile rail order** — lab + lesson lead; the reference rail (TOC,
  relations, problems, sources) follows as "explore further".
- **Learner-facing copy** — home, explore, graph and labs heads rewritten
  in learner-speak; lab cards lead with the title, engine/record ids sit in
  a subtle card footer.
- **Metadata never disappears** — badges, maturity 0–8 and
  `verified_executed` vs `reviewed_unexecuted` are unchanged registry facts;
  only their placement moved.

Implementation map:

- `src/styles/designs.css` — all three token layers, each with separate
  light/dark blocks (`[data-design='x']:not([data-theme='dark'])` /
  `[data-design='x'][data-theme='dark']`) so they layer correctly over
  `tokens.css` and `global.css`. Structural CSS lives in `global.css` and is
  mode-agnostic — modes only re-declare tokens plus a few signature rules.
- `src/layouts/BaseLayout.astro` — pre-paint design script, switcher
  button, bottom tab bar, drawer.
- `scripts/visual-qa.mjs` — runs the full matrix (12 pages × 2 viewports ×
  2 themes) for Hybrid and a contrast-sensitive subset (home, topic, labs)
  for Playful and Sleek, plus a **switcher round-trip check**
  (Hybrid → Playful → Sleek → Hybrid). Expect `VISUAL QA: ALL CHECKS PASSED`
  and `Axe violations total: 0` in every mode.
- `scripts/shots.mjs` — design-review screenshots:
  `DESIGN=playful node scripts/shots.mjs` → `/tmp/shots/*-playful.png`.

## Architecture

```
web/
├── scripts/
│   ├── core.mjs          # load → validate → markdown/KaTeX compile → emit
│   ├── compile.mjs       # full generation into src/generated/ (gitignored)
│   ├── validate.mjs      # integrity gate, exit 0 = clean
│   ├── visual-qa.mjs     # headless axe/overflow/lab/design-mode audit
│   └── shots.mjs         # design-review screenshots (DESIGN=<mode>)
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
