# Benchmark Integrity & Hardware Measurement Standards

DSA Universe **never fabricates benchmarks**. Every performance claim must record:
1. Primary source citation, software version, and hardware platform.
2. Dataset size, distribution, and exact metric (wall-clock latency, throughput, HBM bytes transferred, or memory overhead vs. total RSS).
3. Clear distinction between **theoretical operation counts** (asymptotic Big-O) and **empirical wall-clock measurements** (dominated by L1/L2 cache lines, branch mispredictions, and memory bandwidth).

**Verified Published Reference Point (`SRC-PAPER-FLASHATTN-2022`):** Tri Dao et al. (2022) measured FlashAttention achieving 15% faster end-to-end training than the MLPerf 1.1 BERT-large record (seq len 512), $3\times$ speedup on GPT-2 (seq len 1K) over HuggingFace/Megatron baselines, and $2.4\times$ speedup on Long-Range Arena (1K–4K).
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for benchmark methodology. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
