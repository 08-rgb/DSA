# Arrays — Acceptance Criteria

1. **Educational Completeness:** Page renders opening mystery, 6 structural variants, amortized potential proof (KaTeX), 7-language API table, 4 analogies with explicit break points, 6 mapped problems, and 2 verified engineering case studies with outbound primary links.
2. **Interactive Lab Correctness:** `addr(A[i])` formula matches `base + i * stride` for all types; dynamic resize triggers exact element copy count; Failure Mode accurately demonstrates data overwrite when shifting left-to-right.
3. **Mode Switching:** Switching to `Reference` mode collapses narrative panels and brings definitions, complexity table, and language APIs to the top without page reload.
4. **Canonical Links:** Clicking any mapped algorithm or problem opens either the Contextual Preview Drawer (with one-click return) or navigates to the canonical route without duplicated text.
5. **Accessibility & Performance:** Zero axe-core critical/serious WCAG 2.2 AA violations; full keyboard control of Memory Lab; ARIA live step announcements verified; LCP `< 1.8s`, CLS `< 0.05`.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Arrays acceptance criteria. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
