# Content Reuse & Composition Specification

## 1. Zero-Duplication Authoring Rules

1. **Algorithms in Multiple Chapters:** An algorithm like Kadane's (`ALG-SEQ-KADANE-001`) belongs conceptually to both Arrays and Dynamic Programming. Its full derivation, proof, and implementations live once under `ALG-SEQ-KADANE-001`; the Arrays chapter embeds a lightweight `<CanonicalRef id="ALG-SEQ-KADANE-001" context="subarray-window" />` card.
2. **Problems with Multiple Solutions:** LeetCode 42 (*Trapping Rain Water*, `PROB-LC-0042`) has one problem record and four linked solution records (Brute Force, Prefix/Suffix Maxima, Monotonic Stack, Two Pointers). Both the Arrays page and the Monotonic Stack page reference `PROB-LC-0042`, pre-selecting the relevant solution tab without duplicating the problem statement.
3. **Reusable Datasets:** The 10,000-photo timestamp dataset (`DATASET-PHOTOS-001`) is defined once and imported by the Arrays Memory Lab, Linked List Insertion Lab, and Binary Search Discovery Studio so learners observe direct, apples-to-apples performance changes on familiar data.
4. **Shared Design Tokens:** Individual topic pages never hardcode global hex colors or font sizes; they reference semantic tokens from `11_STRUCTURED_DATA/design-tokens.json` (e.g., `--surface-canvas`, `--ink-primary`, `--accent-chapter`) and declare only local chapter overrides.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for content reuse specification. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations in an architecture decision record (ADR) and explain why the new approach is better.
