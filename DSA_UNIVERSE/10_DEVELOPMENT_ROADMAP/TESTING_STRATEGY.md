# Comprehensive Testing Strategy

1. **Content & Graph Integrity Tests (Vitest / CI):** Validate JSON schemas, canonical ID uniqueness, edge endpoint existence, and prerequisite DAG acyclicity on every commit.
2. **Engine Unit Tests (Vitest):** Test pure TypeScript algorithm trace generators on boundary cases (empty input, 1 element, duplicates, negative weights, integer overflow guards, infinite-loop guards).
3. **Educational Code Verification:** Extract fenced code blocks into an automated Python/JS/C++/Java test harness to upgrade status from `reviewed_unexecuted` to `verified_executed`.
4. **E2E & Cross-Viewport Tests (Playwright):** Verify desktop (`1440×900`), tablet (`834×1194`), and mobile (`390×844`) layouts, zero horizontal overflow, drawer return-stack, and mode toggles.
5. **Accessibility & Performance Gates:** Automated `axe-core` WCAG 2.2 AA checks and Lighthouse CI performance budgets on every PR.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for testing strategy. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
