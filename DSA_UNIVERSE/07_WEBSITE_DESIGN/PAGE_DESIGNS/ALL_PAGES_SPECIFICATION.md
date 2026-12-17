# Complete 23-Page Website Specification

| # | Page Name | Route | Primary Purpose | Core Data Sources | Key Interactive Components |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Homepage** | `/` | Curiosity-first entry, universal search hero, domain atlas | `topics.json`, `visualizations.json` | CommandPalette, Curiosity Cards, Domain Atlas |
| 2 | **Universal Search** | `/search?q=` | Full-page faceted search across all entity types & aliases | All `11_STRUCTURED_DATA/*.json` | Facet Chips, Instant Result Cards, Alias Resolver |
| 3 | **Encyclopedia Explorer** | `/explore` | Browsable 11-domain index with coverage & depth badges | `topics.json`, `algorithms.json` | Domain Filter, Depth Filter, Quick Preview Drawer |
| 4 | **Topic Overview** | `/topics/:slug` | Deep canonical data structure / domain lesson (e.g. Arrays) | `topics.json`, `relationships.json` | ModeSwitcher, Memory/Tree Lab, Code Tabs, Cases |
| 5 | **Subtopic Explorer** | `/topics/:slug/:sub` | Focused sub-units (e.g. Circular Arrays, Lazy Prop) | `topics.json` | Breadcrumb Trail, Focused Mini-Lab |
| 6 | **Algorithm Encyclopedia** | `/algorithms` | Filterable catalog of all algorithms by family & complexity | `algorithms.json` | Complexity Filter, Paradigm Matrix |
| 7 | **Algorithm Discovery** | `/algorithms/:slug` | Guided Discovery page (e.g. Binary Search, Dijkstra) | `algorithms.json`, `visualizations.json` | Discovery Studio, PredictionGate, Failure Lab |
| 8 | **Data Structure Explorer** | `/structures` | Interactive ADT-to-Implementation comparison matrix | `topics.json` | Side-by-Side Complexity & Cache Comparator |
| 9 | **Math Knowledge Base** | `/math` | Theorems, induction, recurrences, FFT, NP reductions | `topics.json`, `sources.json` | Proof Studio, KaTeX, Reduction Graph |
| 10 | **Knowledge Graph Explorer** | `/graph` | Interactive force/layered graph of all canonical nodes | `relationships.json`, `prerequisites.json` | Pan/Zoom Canvas, Prereq Path Tracer, Node Inspector |
| 11 | **Research Library** | `/papers` | Primary papers archive (1959–2026) with claim-level links | `sources.json` | Decade Filter, Open-PDF Links, Citation Export |
| 12 | **Engineering Case Library** | `/engineering` | Verified production case studies & source archaeology | `organizations.json`, `sources.json` | Evidence-Tier Filter, 3-Depth Code Viewer |
| 13 | **Contributor Directory** | `/people` | Canonical profiles of real engineers & researchers | `people.json` | Contribution Timeline, Linked Papers/Repos |
| 14 | **Organization Directory** | `/organizations` | Open-source ecosystems & research labs | `organizations.json` | Linked Case Studies & Verified Repositories |
| 15 | **Historical Timeline** | `/timeline` | Chronological computing milestones (1959–2026) | `sources.json`, `people.json` | Horizontal/Vertical Scrub Timeline |
| 16 | **Problem Encyclopedia** | `/problems` | Multi-platform curated problem index | `problems.json` | 4-Axis Difficulty Filter, Hide-Tags Toggle |
| 17 | **Individual Problem Page** | `/problems/:id` | Independent challenge mode + progressive hint ladder | `problems.json` | Hint Ladder, Editable Input Viz, Multi-Solution Tabs |
| 18 | **Solution Explorer** | `/problems/:id/solutions` | Side-by-side comparison of Brute Force → Optimal solutions | `problems.json` | Complexity Diff Table, Synchronized Code |
| 19 | **Interactive Laboratories Hub** | `/labs` | Direct launchpad for all 8 interactive lab studios | `visualizations.json` | Lab Cards (Memory, Algorithm, Failure, Battle, etc.) |
| 20 | **Personal Knowledge Collections** | `/collections` | Local-first bookmarks, notes, and canonical mastery log | IndexedDB / LocalStorage | Export/Import JSON, Mastery Graph Overlay |
| 21 | **Optional Learning Paths** | `/paths` | Non-confining curated lenses (Beginner, GATE, AI-LLM, etc.) | `02_KNOWLEDGE_ARCHITECTURE/LEARNING_PATHS.md` | Path Progress Ribbon, One-Click Fork |
| 22 | **Advanced AI & LLM Explorer** | `/ai` | Vector search (HNSW), FlashAttention, PagedAttention, Autodiff | `topics.json`, `algorithms.json` | SRAM Tiling Sim, HNSW Layer Explorer |
| 23 | **Research Frontier** | `/frontier` | Quantum, Learning-Augmented, Privacy, Open Problems | `topics.json`, `sources.json` | Status Badges (`Established` vs. `Open Conjecture`) |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for all 23 pages specification. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
