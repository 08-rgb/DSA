# Prerequisite DAG Specification

The prerequisite graph defines what a learner should ideally understand before tackling a topic, while never locking or blocking direct exploration.

```mermaid
graph TD
    MEM["TOP-MEMORY-HIERARCHY-001<br/>CPU & Memory Hierarchy"] --> ARR["DS-ARRAY-001<br/>Arrays"]
    ASYMP["MATH-ASYMPTOTIC-001<br/>Asymptotic Analysis"] --> ARR
    ASYMP --> BSEARCH["ALG-SEARCH-BINARY-001<br/>Binary Search"]
    ARR --> BSEARCH
    ARR --> LL["DS-LINKED-LIST-001<br/>Linked Lists"]
    MEM --> LL
    ARR --> STACK["DS-STACK-001<br/>Stacks & Monotonic Stacks"]
    STACK --> REC["PARADIGM-RECURSION-001<br/>Recursion"]
    MATH_IND["MATH-INDUCTION-001<br/>Induction & Recurrences"] --> REC
    REC --> DP["PARADIGM-DP-001<br/>Dynamic Programming"]
    REC --> TREE["DS-TREE-BINARY-001<br/>Binary Trees & BST"]
    ARR --> HEAP["DS-HEAP-BINARY-001<br/>Binary Heaps"]
    ARR --> SEGTREE["DS-TREE-SEGMENT-001<br/>Segment Trees"]
    TREE --> SEGTREE
    LL --> GRAPH["DS-GRAPH-001<br/>Graphs & Traversals"]
    HEAP --> DIJK["ALG-GRAPH-DIJKSTRA-001<br/>Dijkstra's Algorithm"]
    GRAPH --> DIJK
    GRAPH --> HNSW["AI-VEC-HNSW-001<br/>HNSW Vector Search"]
    LL --> SKIP["DS-SKIPLIST-001<br/>Skip Lists"]
    SKIP --> HNSW
    MEM --> FLASH["AI-ATTN-FLASH-001<br/>FlashAttention (SRAM Tiling)"]
    MATH_LA["MATH-LINALG-001<br/>Linear Algebra & Softmax"] --> FLASH
    MEM --> PAGED["AI-LLM-PAGEDATTN-001<br/>PagedAttention (KV Cache)"]
```

All prerequisite edges are stored in `11_STRUCTURED_DATA/prerequisites.json` and programmatically verified to be 100% acyclic by our validation script.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for prerequisite DAG specification. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations in an architecture decision record (ADR) and explain why the new approach is better.
