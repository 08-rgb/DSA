# Research Methodology & Evidence Standards

## 1. Sixteen-Pass Structured Research Protocol

Research for DSA Universe was organized into 16 structured passes designed for incremental checkpointing, source triangulation, and zero fabricated claims:

1. **Pass 1:** Foundational textbooks and introductory university curricula (MIT, Princeton, Berkeley, UIUC, Stanford).
2. **Pass 2:** Undergraduate core data structures and classical algorithms.
3. **Pass 3:** Graduate and advanced data structures (MIT 6.851, amortized/persistent/succinct/external-memory).
4. **Pass 4:** Competitive programming and algorithmic problem-solving patterns (CP-Algorithms, USACO Guide, CSES, Library Checker).
5. **Pass 5:** Discrete mathematics, combinatorics, number theory, probability, linear algebra, and computational complexity theory.
6. **Pass 6:** Operating systems, databases, storage engines, networking, compilers, and browser internals.
7. **Pass 7:** Parallel, distributed, cache-oblivious, and GPU memory-hierarchy algorithms.
8. **Pass 8:** Classical AI search, planning, and machine learning algorithms.
9. **Pass 9:** Deep learning computational graphs, transformers, vector search (HNSW), FlashAttention, and LLM serving (PagedAttention).
10. **Pass 10:** Primary historical research papers (1959–2023) and contributor verification.
11. **Pass 11:** Open-source engineering source-code archaeology (Redis, CPython, OpenJDK, PostgreSQL, Git, vLLM).
12. **Pass 12:** Curated problem verification across online judges and classical archives.
13. **Pass 13:** Cross-source comparison, canonical ID deduplication, and prerequisite DAG verification.
14. **Pass 14:** Educational psychology & pedagogy review (guided discovery, worked examples, contrasting cases, cognitive load).
15. **Pass 15:** Deep educational authoring paired with website presentation and interaction specifications.
16. **Pass 16:** Technical architecture, design system tokenization, roadmap planning, and automated validation audit.

## 2. Six-Tier Evidence Classification Standard

Every technical, historical, or engineering claim in DSA Universe carries an explicit evidence classification so learners and implementers never mistake an educational simplification for a verified production fact:

| Tier | Code | Definition | Example |
| :--- | :--- | :--- | :--- |
| 1 | `verified_implementation` | Directly verified in public source code, official documentation, or primary peer-reviewed paper | Redis `src/quicklist.c` doubly linked list of listpacks (Matt Stancliff, 2014; migrated from ziplist to listpack) |
| 2 | `documented_decision` | Explicitly explained by authors/maintainers in design docs, commit messages, or mailing lists | Tim Peters' `Objects/listsort.txt` rationale for natural run detection and Powersort merge policy |
| 3 | `technical_inference` | Sound engineering deduction from verified mechanics, labeled as inference | Cache-line spatial locality advantage of contiguous arrays over scattered heap nodes on modern x86-64/ARM64 CPUs |
| 4 | `educational_simplification` | Intentionally streamlined model for clarity, with explicit notes on omitted production details | Simplified 30-line educational Quicklist omitting LZF compression and packed integer encodings |
| 5 | `hypothetical` | Invented scenario used to motivate a concept, never presented as real company internals | Hypothetical 10,000-photo archive or hypothetical movie catalog without search |
| 6 | `unverified_gap` | Claim or source that is paywalled, proprietary, or not yet inspected; logged in `RESEARCH_GAPS.md` | Proprietary ranking internals of closed-source commercial search engines |

## 3. Copyright, Licensing & Attribution Policy

- **No verbatim copying of protected prose, problem statements, or proprietary test cases.** External online judge problems (LeetCode, Codeforces, CSES, AtCoder, HackerRank) are linked via canonical URLs with original problem summaries, original walkthrough examples, and independent solutions.
- **Open-licensed sources** (e.g., Jeff Erickson's *Algorithms* under CC BY 4.0; Pat Morin's *Open Data Structures* under CC BY; MIT OCW under CC BY-NC-SA) are properly attributed with exact license URLs and never pasted wholesale.
- **Code implementations** authored in DSA Universe are original educational implementations, clearly labeled as `reviewed_unexecuted` unless run and verified by an automated test suite during implementation.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for research methodology and evidence standards. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations in an architecture decision record (ADR) and explain why the new approach is better.
