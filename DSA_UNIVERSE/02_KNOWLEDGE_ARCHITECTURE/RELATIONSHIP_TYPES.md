# Typed Relationship Vocabulary

DSA Universe defines 26 canonical edge types in `11_STRUCTURED_DATA/relationships.json`, grouped into five semantic families:

| Family | Edge Type | Inverse Label | Allows Cycles? | UI Presentation |
| :--- | :--- | :--- | :--- | :--- |
| **Dependency** | `prerequisite-of` | `depends-on` | **No (Strict DAG)** | Prerequisite Pill Bar at top of lesson |
| **Structural** | `operates-on` | `operated-on-by` | Yes | Algorithm Ecosystem Drawer on DS pages |
| **Structural** | `uses` | `used-by` | Yes | "Building Blocks" chip list |
| **Structural** | `implements` | `implemented-by` | Yes | ADT-to-Implementation comparison matrix |
| **Taxonomic** | `generalization-of` | `specialization-of` | No | Hierarchy breadcrumb & graph tree layer |
| **Taxonomic** | `variant-of` | `has-variant` | No | Variant Selector tabs |
| **Comparative** | `alternative-to` | `alternative-to` | Yes | Comparison Lab quick-launch button |
| **Comparative** | `compared-with` | `compared-with` | Yes | Side-by-side Decision Table link |
| **Comparative** | `optimization-of` | `optimized-by` | No | Discovery Journey evolution stepper |
| **Pedagogical** | `motivated-by` | `motivates` | Yes | Chapter Transition Banner |
| **Pedagogical** | `explained-by` | `explains` | Yes | Analogy / Concept Card |
| **Pedagogical** | `visualized-by` | `visualizes` | Yes | Interactive Lab embed |
| **Pedagogical** | `demonstrated-by` | `demonstrates` | Yes | Classical Example link |
| **Pedagogical** | `continues-story` | `preceded-in-story-by` | No | Narrative Timeline ribbon |
| **Pedagogical** | `leads-to` | `led-from` | Yes | "Next Curiosity" chapter ending card |
| **Pedagogical** | `shares-analogy-with` | `shares-analogy-with` | Yes | Cross-domain insight callout |
| **Practice** | `solves` | `solved-by` | Yes | Problem-to-Algorithm solution tabs |
| **Practice** | `assessed-by` | `assesses` | Yes | Inline Quiz / Debugging Challenge |
| **Provenance** | `discovered-by` | `discovered` | Yes | Historical Attribution badge |
| **Provenance** | `contributed-to-by` | `contributed-to` | Yes | Engineering Contributor card |
| **Provenance** | `used-in` | `uses-in-production` | Yes | Engineering Case Study badge |
| **Provenance** | `documented-in` | `documents` | Yes | Primary Source citation chip |
| **Provenance** | `supported-by` | `supports` | Yes | Evidence & Benchmark footnote |
| **Provenance** | `introduced-in` | `introduces` | Yes | Original Paper timeline marker |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for typed relationship vocabulary. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations in an architecture decision record (ADR) and explain why the new approach is better.
