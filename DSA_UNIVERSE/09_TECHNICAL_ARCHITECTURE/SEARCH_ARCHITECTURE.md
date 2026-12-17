# Universal Search & Indexing Architecture

Two-tier instant search: (1) In-memory `MiniSearch` index (~50 KB gzipped) indexing all canonical IDs, titles, aliases (`BIT` → `Fenwick Tree`), API method names (`Arrays.sort`), and problem numbers (`LC 42`, `CSES 2169`); (2) `Pagefind` chunked full-text index loaded on demand for deep prose search.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Universal Search & Indexing Architecture. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
