# Large Language Model Algorithms & Systems Infrastructure — V2 Deep Expansion

**Canonical IDs:** `llm.speculative_decoding`, `llm.tokenization_bpe`, `llm.moe_routing`, `llm.quantization`, `llm.distributed_parallelism`, `llm.autodiff` | **Maturity Level:** Level 8 (Autodiff & Tiled Online Attention `verified_executed` in `test_16` & `test_17`; Speculative Decoding primary-source verified)  
**Primary Sources:**
- Y. Leviathan, M. Kalman, Y. Matias (2023), *"Fast Inference from Transformers via Speculative Decoding,"* *ICML 2023 Oral* (`https://arxiv.org/abs/2211.17192`).
- T. Dao et al. (2022), *"FlashAttention,"* (`https://arxiv.org/abs/2205.14135`).
- W. Kwon et al. (2023), *"Efficient Memory Management for Large Language Model Serving with PagedAttention"* (`https://arxiv.org/abs/2309.06180`).

## 1. Speculative Decoding — Memory-Bandwidth Arbitrage Without Quality Loss
Autoregressive LLM decoding is **memory-bandwidth bound**: generating 1 token requires streaming billions of model weights from GPU HBM into SRAM, leaving tensor cores mostly idle. Verification of $\gamma$ candidate tokens in parallel costs nearly the same wall-clock time as generating 1 token!
- **Algorithm (Leviathan et al., 2023):**
  1. A small, fast **draft model** $M_q$ autoregressively proposes $\gamma$ tokens $x_1, \dots, x_\gamma$.
  2. The large **target model** $M_p$ scores all $\gamma$ tokens in **one parallel forward pass**.
  3. For each token $x_i$, accept with probability $\min\big(1, \frac{p(x_i)}{q(x_i)}\big)$. On the first rejection, resample from the normalized residual distribution $\text{norm}(\max(0, p(x) - q(x)))$ and discard subsequent draft tokens.
- **Exact Distribution Guarantee:** By rejection-sampling algebra, every emitted token follows $p(x)$ **exactly**—delivering $2\times\text{--}3\times$ wall-clock speedups on T5-XXL (Leviathan et al., 2023) with zero quality degradation.

## 2. Subword Tokenization: Byte-Pair Encoding (BPE) & Unigram LM
- **BPE (Sennrich et al. / GPT family):** Starts from UTF-8 bytes and iteratively merges the most frequent adjacent pair using a **priority queue + doubly linked list** of token occurrences for $O(N \log V)$ merge updates.
- **Unigram LM (SentencePiece):** Starts from a large candidate vocabulary and prunes tokens using **Viterbi dynamic programming** (shortest path on a word-segmentation DAG) to maximize corpus log-likelihood.

## 3. Reverse-Mode Automatic Differentiation (Backpropagation as DAG DP)
Every neural network forward pass constructs a **Directed Acyclic Graph (DAG)** of elementary operations. Reverse-mode autodiff computes $\frac{\partial \mathcal{L}}{\partial v}$ for *all* parameters in a single reverse topological sweep:
$$\frac{\partial \mathcal{L}}{\partial u} = \sum_{v \in \text{out}(u)} \frac{\partial \mathcal{L}}{\partial v} \cdot \frac{\partial v}{\partial u}.$$
Because a scalar loss has 1 output and $10^9+$ inputs, reverse-mode costs $O(1)\times$ forward time (whereas forward-mode would cost $O(10^9)\times$). Verified to $10^{-9}$ analytical precision in `test_16_reverse_mode_autodiff`.

## 4. Mixture-of-Experts (MoE) Routing & Load-Balancing
Instead of activating all parameters per token, a lightweight gating network computes top-$k$ (typically $k=1$ or $2$) expert probabilities per token. The core systems challenge is **token load skew** (all tokens routing to 1 GPU): solved via auxiliary load-balancing loss + **capacity factor** dropping or Sinkhorn/expert-choice routing, communicating across GPUs via `All-to-All` collectives.

## 5. Quantization (INT8 / INT4 / FP8) & Distributed Parallelism
- **Quantization:** Compresses 16-bit weights ($w$) into 4-bit integers via affine scaling $q = \text{round}(w / s) + z$ per group (e.g., 128 weights per group, AWQ/GPTQ), slashing HBM bandwidth bottlenecks by $3\times\text{--}4\times$.
- **Parallelism Taxonomy:**
  - **Data Parallelism (DP / FSDP / ZeRO):** Replicate/shard model across replicas, synchronize gradients via `AllReduce` / `ReduceScatter` + `AllGather`.
  - **Tensor Parallelism (TP):** Split individual weight matrices column/row-wise across NVLink-connected GPUs within a node.
  - **Pipeline Parallelism (PP):** Partition transformer layers across nodes, minimizing pipeline "bubbles" via 1F1B micro-batch scheduling.
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
