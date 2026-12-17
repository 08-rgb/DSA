# CI/CD & Deployment Plan

GitHub Actions pipeline: `lint` → `typecheck` → `validate-content (DAG + IDs + links)` → `vitest (engines)` → `astro build` → `playwright + axe-core + lighthouse` → deploy immutable preview & production build to global Edge CDN.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for CI/CD & Deployment Plan. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
