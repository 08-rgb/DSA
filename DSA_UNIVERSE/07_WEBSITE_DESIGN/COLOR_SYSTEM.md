# Color System & Contrast Tokens

Canonical JSON source: `11_STRUCTURED_DATA/design-tokens.json`.

| Token | Light Mode | Dark Mode | Purpose & Contrast Guarantee |
| :--- | :--- | :--- | :--- |
| `--surface-canvas` | `#FAF9F6` | `#0E1117` | Primary archival page background |
| `--surface-card` | `#FFFFFF` | `#161B22` | Elevated panels, labs, and code containers |
| `--surface-subtle` | `#F3F2EE` | `#1F2630` | Table headers, secondary containers |
| `--ink-primary` | `#111827` | `#F3F4F6` | Primary body copy (Contrast > 14:1) |
| `--ink-secondary` | `#4B5563` | `#9CA3AF` | Captions, metadata, breadcrumbs (Contrast > 6.5:1) |
| `--border-subtle` | `#E5E7EB` | `#2D3748` | Hairline 1px borders |
| `--status-success` | `#059669` | `#34D399` | Verified invariants, settled nodes, cache hits |
| `--status-warning` | `#D97706` | `#FBBF24` | Cache misses, frontier nodes, resize spikes |
| `--status-error` | `#DC2626` | `#F87171` | Failure labs, negative-edge traps, out-of-bounds |
| `--focus-ring` | `#2563EB` | `#60A5FA` | 2px keyboard focus outline with 2px offset |

**Colorblind-Safe Visualization Palette (Okabe–Ito inspired):** Blue `#0072B2`, Vermilion `#D55E00`, Bluish Green `#009E73`, Amber `#E69F00`, Purple `#CC79A7` — always paired with distinct patterns/icons.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for color system. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
