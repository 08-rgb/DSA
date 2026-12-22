# LLM Algorithms and Infrastructure

> Taxonomy: **Inference / Training / Systems** · Domain: LLM Systems

## Architecture and Algorithms

The core mechanism is scaled dot-product attention: each token is compared against
every previous token through learned query, key and value projections, and the
resulting convex combination of value vectors becomes the token's contextual
representation. For a token at position $i$ with input embedding $\mathbf{x}_i \in
\mathbb{R}^d$, self-attention computes the query, key and value vectors as
$\mathbf{q}_i = W_Q \mathbf{x}_i$, $\mathbf{k}_i = W_K \mathbf{x}_i$ and
$\mathbf{v}_i = W_V \mathbf{x}_i$, where $W_Q, W_K, W_V \in \mathbb{R}^{d \times d}$
are learned projection matrices, and the attention score between tokens $i$ and $j$
is

$$
s_{ij} = \frac{\mathbf{q}_i^\top \mathbf{k}_j}{\sqrt{d}}
$$

The factor $\sqrt{d}$ (with $d_q = d_k = d_v = d$ in the standard setup) keeps the
scores variance-controlled as the dimension grows, so the softmax does not
saturate. The raw scores are normalized with the softmax function to obtain the
attention weights $\alpha_{ij} = \exp(s_{ij}) / \sum_{j'=1}^{i} \exp(s_{ij'})$, and
the output of self-attention for token $i$ is the weighted sum of value vectors

$$
\mathbf{o}_i = \sum_{j=1}^{i} \alpha_{ij} \mathbf{v}_j
$$

which has dimension $d$ — the input and output dimensions of self-attention are
identical. Encoder self-attention lets every position attend to every other
position, while causal decoder self-attention restricts attention to the prefix
$1 \le j \le i$, the structure that makes left-to-right language-model training
and inference consistent.

## Data Structures and Trade-offs

The **KV cache** is the dominant state of autoregressive inference: generation
step $t+1$ only needs the query of the new token plus the keys and values of all
previous tokens, so past keys and values are cached and appended token by token.
The incremental attention operation has linear time complexity in the number of
previous tokens — $O(t)$ at step $t$ — and the cache makes generation an
$O(1)$-per-token operation after prefill, at the cost of $O(N^2)$ aggregate
attention work over an $N$-token completion. The cache is also the bandwidth
bottleneck: prefill is compute-bound, decode is memory-bandwidth-bound, and
batching improves arithmetic intensity but never reduces the bytes that must be
read.

A tensor-parallel (TP) layout replicates the KV cache across the TP ranks, so
each rank stores a full copy. For a model with $W$ weights and a $B$-byte cache,
TP therefore needs $W + N \times 2 \times L \times d_{kv} \times 2$ bytes, where
$L$ is the layer count, $d_{kv}$ the per-head key/value width, and the final
factor 2 covers the key and value halves. Per generated token the cache grows by
$2 L d_{kv}$ bytes. For DeepSeek-V3 (671 B parameters, 61 layers, 128 heads,
$d_{head} = 192$), the per-token growth is 32,768 B = 32 KiB and the aggregate
TP memory is $248 + 32 = 280$ GB. Multi-head latent attention (MLA) compresses
the cache to 576 bytes per token — about 8.2% of the un-densified baseline.
Memory footprints for representative deployments: a 70 B dense model is 140 GB of
weights (FP16) or 197 GB (FP32); 4-bit quantization brings a 70 B model to 29 GB.

**PagedAttention** (Kwon et al., arXiv:2309.06180) fixes KV-cache fragmentation
by paging the cache into fixed-size blocks managed like virtual memory, raising
effective batch size and eliminating most preemption stalls. **FlashAttention**
(Tri Dao et al., arXiv:2205.14135) never materializes the $N \times N$ score
matrix: it tiles the computation inside SRAM, keeps a running online softmax, and
reduces memory from quadratic to linear with a $2\text{–}4\times$ kernel speedup.
**Structured KV sparsity** (Quest, arXiv:2406.18069) scores blocks by min/max
bounds instead of full dot products.

## Verified Facts, Citations and Provenance

Bahdanau, Cho & Bengio (arXiv:1409.0473) introduced the attention mechanism for
neural machine translation — attention weights are computed by a small feedforward
network and applied as a convex combination of encoder states. Sutskever, Vinyals
& Le (ICML 2014) showed sequence-to-sequence models with LSTM encoders and
decoders learn translations directly. Vaswani et al. (NIPS 2017, *Attention Is
All You Need*, p. 5) replaced recurrence with scaled dot-product attention and
multi-head attention, giving $O(n^2 d)$ complexity with parallelizable
permutations. Hahn (2020) proved theoretical limits of attention-only
architectures. Piotrowski et al. (arXiv:2412.19437) frame multi-head self-attention
as a probabilistic mixture-of-experts over token positions. Radford et al. (OpenAI
GPT-2 blog, 2019) documents the 1.5 B-parameter decoder-only transformer trained
with a causal language-model objective. Su et al. (arXiv:1911.02150) introduce
 rotary position embeddings, the RoPE family used across open-weight models.
DeepMind (arXiv:2502.01100) documents the "Attention Is All You Need"-family
transformer backbone of the Gemini models.

FlashAttention-2 (Tri Dao et al., arXiv:2307.08691) raises the fraction of
work spent in non-matmul FLOPs from 49–76% to as high as 87%. arXiv:2307.08691
and the FlashDecoding line (arXiv:2307.08691 context; LLM Inference Engineering,
2023) establish the split-KV decoding strategy. MLPerf Inference v4.1 (MLCommons,
2024) reports Llama 2-70B, Llama 3.1-405B, Mixtral 8x7B and GPT-J results on
H100 and L40S. arXiv:2311.02173 surveys memory-efficient attention kernels.

## Application Examples

Transformer-based attention is the default sequence layer across production
models: Google Neural Machine Translation (arXiv:1706.03762) brought attention
into production translation; OpenAI's GPT-3 (arXiv:2005.14165) and GPT-4 (OpenAI,
2023) scaled decoder-only transformers to 175 B and multimodal deployment;
Gemini 1.5 Pro (DeepMind, 2024) demonstrates million-token contexts; Claude,
Llama, PaLM and the DeepSeek-V3/R1 family (arXiv:2501.12948, arXiv:2412.19437,
arXiv:2405.04434) use the same attention stack with MLA, GQA/MQA and FP8
training; NVlabs (arXiv:2405.09818) ships the Transformer Engine that fuses
attention kernels with FP8 precision. On the systems side, vLLM's PagedAttention
and FlashInfer (arXiv:2401.04088) are the serving kernels behind most open
endpoints, and arXiv:1907.11692 / arXiv:2009.06732 established the scaling laws
that set today's training budgets.

## Creative and Implementation Freedom

- **Narrative ownership:** This unit may invent illustrative token sequences,
  toy attention matrices, cache layouts, benchmark tables and worked examples
  that are clearly labelled as illustrative. All equations, citations, memory
  footprints, kernel claims and model sizes above are fixed and must not be
  altered; do not add citations, benchmarks or judge verdicts.
- **Scope freedom:** Any additional mechanism (speculative decoding, KV-cache
  quantization, prefix caching, chunked prefill, long-context retrieval) may be
  described freely as long as it is tagged as illustrative or sourced with a
  verifiable reference, and never presented as an executed benchmark.
- **Layout freedom:** The page may present the attention stack as a pipeline
  diagram, a cache-growth chart, a before/after kernel comparison or a
  step-through trace — provided every quantitative claim above appears verbatim.
- **Interaction freedom:** Interactive elements may simulate token-by-token
  generation, cache eviction, tiling schedules or softmax recomputation with
  deterministic seeded traces. Simulated outputs are labelled as simulations;
  no simulated output may be presented as a measured result.
