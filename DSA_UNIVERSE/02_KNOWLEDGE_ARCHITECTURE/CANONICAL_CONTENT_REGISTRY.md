# Canonical Content Registry & ID Scheme

**Checkpoint status.** The sections below describe the inherited plan or V3 snapshot. For current maturity, evidence and open requirements, use the [research report](../FINAL_RESEARCH_AND_QUALITY_REPORT.md) and [unit progress registry](../11_STRUCTURED_DATA/research-progress.json). Implementation order remains provisional until research sign-off.

**Rule:** *Write once. Reference anywhere. Update once. Reflect everywhere.*

## 1. Stable ID Format

Canonical IDs are immutable, uppercase, hyphen-delimited strings independent of page titles or URL slugs:

`<TYPE>-<DOMAIN_OR_FAMILY>-<NAME>-<NNN>`

- **Aliases & Redirects:** Every canonical record includes an `aliases` array (e.g., `DS-TREE-FENWICK-001` aliases `["Binary Indexed Tree", "BIT"]`) so Universal Search resolves any synonym immediately to the single canonical record.
- **Contextual Wrappers vs. Canonical Cores:** When the Arrays chapter mentions Binary Search, it displays a concise 2-sentence contextual bridge explaining *why* contiguous $O(1)$ indexing enables midpoint jumping, and links directly to `ALG-SEARCH-BINARY-001` (or opens it in the Contextual Preview Drawer) rather than duplicating the binary search proof or code.

## 2. Canonical Mastery Tracking

Because a learner may encounter `ALG-SEARCH-BINARY-001` while reading Arrays, Searching, or Java `Arrays.binarySearch`, completion/mastery state is keyed strictly by canonical ID (`ALG-SEARCH-BINARY-001`) in client storage. Completing it once marks it mastered everywhere it is referenced, while distinct variant/application IDs (e.g., `ALG-SEARCH-BINARY-PREDICATE-001`) track their own mastery independently.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for canonical content registry. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations in an architecture decision record (ADR) and explain why the new approach is better.
