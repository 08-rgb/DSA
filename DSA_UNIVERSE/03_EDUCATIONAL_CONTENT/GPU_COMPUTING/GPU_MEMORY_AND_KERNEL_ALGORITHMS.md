# GPU Computing & Parallel Kernel Algorithms (`TOP-GPU-KERNELS-001`)

**Canonical ID(s):** `TOP-GPU-KERNELS-001` | **Route:** `/systems/gpu-computing`  
**Chapter Accent Override:** Light `#15803D` / Dark `#4ADE80` (inherits all base tokens from `11_STRUCTURED_DATA/design-tokens.json`)

## Educational Specification
SIMT Warp Execution (32-thread lockstep warps, warp divergence penalty); GPU Memory Hierarchy (Registers → Shared Memory / SRAM → L2 → HBM/Global Memory); Memory Coalescing (aligned adjacent thread accesses); Shared-Memory Tiled Matrix Multiplication (reducing global HBM reads by tile width $T$); Warp-Level Shuffle Reductions; Kernel Fusion (eliminating intermediate HBM materialization — direct bridge to FlashAttention); Collective Communication (Ring All-Reduce).

## Website Presentation, Visual & Interaction Specification
- **Page Layout:** Editorial 68ch primary reading column with sticky prerequisite pill bar, Reading Mode Switcher (`Discovery` | `Reference` | `Engineering` | `Research`), inline KaTeX derivations, and canonical backlink drawer.
- **Interactive Experience:** Interactive **2D Shared-Memory Tile Stepper** comparing naive GEMM HBM bandwidth vs. $16 \times 16$ SRAM tiled GEMM with live arithmetic-intensity (FLOPs/byte) Roofline readout.
- **Responsive & Accessibility:** Desktop 60/40 lab split collapses to vertical stack on Tablet (`768–1279px`) and touch-friendly (`>=44px` controls) card flow on Mobile (`<768px`). Full keyboard navigation, color-independent pattern/label encodings, ARIA live step narration, and `prefers-reduced-motion` instant state transitions.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for GPU Computing & Parallel Kernel Algorithms. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
