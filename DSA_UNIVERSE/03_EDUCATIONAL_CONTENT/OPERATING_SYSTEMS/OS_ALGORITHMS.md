# Operating Systems Algorithms (`TOP-OS-PAGING-001`)

**Canonical ID(s):** `TOP-OS-PAGING-001` | **Route:** `/systems/operating-systems`  
**Chapter Accent Override:** Light `#0F766E` / Dark `#2DD4BF` (inherits all base tokens from `11_STRUCTURED_DATA/design-tokens.json`)

## Educational Specification
CPU Scheduling (Round-Robin, Shortest Job First, Linux Completely Fair Scheduler / EEVDF using Red-Black Trees); Virtual Memory & Page Replacement (Belady's Optimal Clairvoyant, FIFO & Belady's Anomaly, LRU via Hash Map + Doubly Linked List in $O(1)$, LFU, Clock/Second-Chance, ARC); Synchronization & Deadlock Avoidance (Dijkstra's Banker's Algorithm, Dining Philosophers, Readers-Writers, Lock-Free Wait-Free progress guarantees).

## Website Presentation, Visual & Interaction Specification
- **Page Layout:** Editorial 68ch primary reading column with sticky prerequisite pill bar, Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), inline KaTeX derivations, and canonical backlink drawer.
- **Interactive Experience:** Interactive **Page Replacement Simulator** where learners feed a page reference string (including Belady's Anomaly `[1,2,3,4,1,2,5,1,2,3,4,5]`) and watch FIFO page faults *increase* when adding a 4th frame while LRU/Optimal stay monotonic.
- **Responsive & Accessibility:** Desktop 60/40 lab split collapses to vertical stack on Tablet (`768–1279px`) and touch-friendly (`>=44px` controls) card flow on Mobile (`<768px`). Full keyboard navigation, color-independent pattern/label encodings, ARIA live step narration, and `prefers-reduced-motion` instant state transitions.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Operating Systems Algorithms. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
