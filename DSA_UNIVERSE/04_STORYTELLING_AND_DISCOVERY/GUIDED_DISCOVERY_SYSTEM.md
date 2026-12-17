# Guided Discovery State Machine

Every major algorithm lesson implements a deterministic 7-stage discovery flow (skippable via Reference Mode):

1. `STATE_PROBLEM`: Present constraints and small manual input; hide algorithm name.
2. `STATE_PREDICT`: Prompt learner to pick a strategy or estimate operation count.
3. `STATE_NAIVE`: Run simplest correct brute-force approach; display exact op counter.
4. `STATE_SCALE`: Scale $N$ by $100\times$ and expose the bottleneck visually.
5. `STATE_COUNTEREXAMPLE`: Test a plausible greedy/shortcut idea and watch Dev (Skeptic) break it with a minimal counterexample.
6. `STATE_INSIGHT`: Derive the mathematical invariant / representation change that eliminates redundant work.
7. `STATE_REVEAL`: Formally reveal the algorithm name, historical attribution, proof, multi-language code, and engineering cases.
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for guided discovery system. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
