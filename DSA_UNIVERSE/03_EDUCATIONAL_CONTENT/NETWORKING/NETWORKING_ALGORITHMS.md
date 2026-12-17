# Computer Networking Algorithms (`TOP-NET-ROUTING-001`)

**Canonical ID(s):** `TOP-NET-ROUTING-001` | **Route:** `/systems/networking`  
**Chapter Accent Override:** Light `#0369A1` / Dark `#38BDF8` (inherits all base tokens from `11_STRUCTURED_DATA/design-tokens.json`)

## Educational Specification
Link-State Routing (OSPF running Dijkstra's algorithm on topology LSAs) vs. Distance-Vector Routing (RIP/Bellman–Ford & count-to-infinity problem) vs. Path-Vector (BGP policy routing); Longest Prefix Match via Compressed Radix/Patricia Tries in hardware routers; Congestion Control (AIMD, TCP Cubic, BBR bottleneck bandwidth/RTT estimation); Packet Scheduling (Weighted Fair Queuing, Token/Leaky Bucket); Consistent Hashing with virtual nodes (ring partitioning).

## Website Presentation, Visual & Interaction Specification
- **Page Layout:** Editorial 68ch primary reading column with sticky prerequisite pill bar, Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), inline KaTeX derivations, and canonical backlink drawer.
- **Interactive Experience:** Interactive **Consistent Hashing Ring Lab**: add/remove server nodes and watch how minimal keys remap compared to naive `hash(k) % N`.
- **Responsive & Accessibility:** Desktop 60/40 lab split collapses to vertical stack on Tablet (`768–1279px`) and touch-friendly (`>=44px` controls) card flow on Mobile (`<768px`). Full keyboard navigation, color-independent pattern/label encodings, ARIA live step narration, and `prefers-reduced-motion` instant state transitions.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Computer Networking Algorithms. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
