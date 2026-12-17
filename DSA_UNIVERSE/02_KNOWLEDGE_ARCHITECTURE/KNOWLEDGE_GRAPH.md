# Knowledge Graph Architecture

**Checkpoint status.** The sections below describe the inherited plan or V3 snapshot. For current maturity, evidence and open requirements, use the [research report](../FINAL_RESEARCH_AND_QUALITY_REPORT.md) and [unit progress registry](../11_STRUCTURED_DATA/research-progress.json). Implementation order remains provisional until research sign-off.

DSA Universe models computational knowledge as a **typed, directed property multigraph** $G = (V, E)$ where vertices $V$ are canonical entities and edges $E$ carry semantic relationship types.

## 1. Entity Node Types

| Prefix | Entity Type | Source JSON | Example ID |
| :--- | :--- | :--- | :--- |
| `TOP-` | Domain / Foundational Topic | `topics.json` | `TOP-MEMORY-HIERARCHY-001` |
| `DS-` | Data Structure | `topics.json` | `DS-ARRAY-001`, `DS-TREE-SEGMENT-001` |
| `ALG-` | Algorithm / Variant | `algorithms.json` | `ALG-SEARCH-BINARY-001`, `ALG-GRAPH-DIJKSTRA-001` |
| `PARADIGM-` | Design Paradigm | `topics.json` | `PARADIGM-RECURSION-001`, `PARADIGM-DP-001` |
| `AI-` | AI / ML / LLM Computational Technique | `topics.json` / `algorithms.json` | `AI-VEC-HNSW-001`, `AI-ATTN-FLASH-001` |
| `MATH-` | Mathematical Concept / Theorem | `topics.json` | `MATH-AMORTIZED-001`, `MATH-LOGARITHM-001` |
| `API-` | Language Standard Library API | `topics.json` | `API-JAVA-ARRAYS-SORT-001` |
| `PROB-` | Curated Problem | `problems.json` | `PROB-LC-0042`, `PROB-CSES-2169` |
| `CASE-` | Real-World Engineering Case Study | `organizations.json` / `06_ENGINEERING_ENCYCLOPEDIA` | `CASE-REDIS-QUICKLIST-001` |
| `PPL-` | Verified Contributor / Researcher | `people.json` | `PPL-DIJKSTRA-001`, `PPL-STANCLIFF-001` |
| `ORG-` | Organization / Open-Source Project | `organizations.json` | `ORG-REDIS-001`, `ORG-CPYTHON-001` |
| `SRC-` | Verified Primary Source / Paper / Book | `sources.json` | `SRC-PAPER-DIJKSTRA-1959` |
| `VIZ-` | Interactive Visualization Configuration | `visualizations.json` | `VIZ-ARRAY-MEMORY-001` |

## 2. Graph Invariants & Validation Rules

1. **Prerequisite Subgraph Acyclicity:** The subgraph $G_{\text{prereq}} = (V, E_{\text{prerequisite-of}})$ MUST be a Directed Acyclic Graph (DAG). Build-time Kahn's topological sort fails the build if any prerequisite cycle is detected.
2. **Conceptual Cycles Permitted:** Non-prerequisite edges (`compared-with`, `alternative-to`, `shares-analogy-with`, `uses`) may validly form cycles (e.g., Arrays `compared-with` Linked Lists and vice versa).
3. **Referential Integrity:** Every edge endpoint (`source`, `target`) must exist in one of the canonical JSON registries. Orphaned nodes (degree 0) trigger a warning in the CI content audit.
4. **Bidirectional Backlinks:** Every page automatically renders incoming edges ("Referenced By", "Solved Using This", "Builds On This") computed at build time from `relationships.json`.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for knowledge graph architecture. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations in an architecture decision record (ADR) and explain why the new approach is better.
