# Moving fewer bytes through an AI pipeline

**Units:** AI-GPU-TREE-REDUCTION-001, AI-ATTN-GROUPS-001. **Display:** [Reduction and Attention laboratories](../../08_INTERACTIVE_EXPERIENCES/RESEARCH_LABS.md).

A lab technician has 1,024 readings and only a handful of people to add them. One reader could add every value in sequence. Giving each helper a disjoint chunk and then combining subtotal pairs speeds the dependency chain. A balanced reduction performs $n-1$ additions and has depth $\lceil\log_2 n\rceil$ under an ideal work/span model. Each partial is the sum of a disjoint interval and combining adjacent partials preserves that invariant. Handle an odd final element by carrying it forward. A prefix scan returns all partial totals. An upsweep computes subtree totals, a downsweep passes the sum of earlier subtrees, and the root starts with the identity. Associativity, operand order for noncommutative operations, and an identity are essential.

```{.python #PY-REDUCE-001}
def tree_sum(values):
    current = list(values)
    while len(current) > 1:
        paired = [current[i] + current[i + 1]
                  for i in range(0, len(current) - 1, 2)]
        if len(current) % 2:
            paired.append(current[-1])
        current = paired
    return current[0] if current else 0
```

Python executes this serially, with $O(n)$ work and memory. In floating point, different grouping can change the result. For `[1e16, 1.0, -1e16, 1.0]`, adjacent pairing gives 0 while a left fold gives 1 in binary64. An accurate reference such as `math.fsum` gives 2 on this input.

A GPU launch groups threads into blocks. In CUDA, adjacent threads that access nearby aligned addresses can use fewer global memory transactions. In tiled matrix multiplication, a block loads tiles of $A$ and $B$ into shared memory, reuses their entries for multiple outputs, and loops over the inner dimension. Fringes need masked loads or padding. Threads participating in a block barrier must reach compatible synchronization points. A larger tile can raise reuse and also increase register and shared-memory pressure, reducing resident blocks. Compare occupancy, bytes transferred, tile shape, numerical error and measurement setup. NVIDIA's reduction walkthrough shows shared-memory stages, decreasing active lanes and assigning multiple inputs per thread. It is a teaching source with historical device assumptions. CUDA hardware verification remains open.

## Query heads can share memory

In scaled dot-product attention, query $q_i$ scores key $k_j$ by $q_i\cdot k_j/\sqrt d$. Normalize scores over visible keys and take the weighted sum of their values. Masking future keys before normalization guarantees that earlier positions do not depend on later tokens. For a fully masked row, softmax over no keys is undefined mathematically; specify output policy and test the exact library backend. For grouped query attention with $H_q$ query heads and $H_{kv}$ key/value heads, the divisibility $H_q\bmod H_{kv}=0$ creates a uniform mapping from group to cache head. Multi-head attention uses equal counts, multi-query uses one key/value head, and grouped queries interpolate. The row has a distinct query in every head even when shared keys match. PyTorch 2.6 documents experimental GQA and backend constraints. Its pseudocode repeats keys and values to express equivalent semantics. Storage savings require a backend that preserves sharing rather than materializing those repeats.

Online softmax maintains $m=\max s_j$, $z=\sum_j e^{s_j-m}$ and $u=\sum_j e^{s_j-m}v_j$. Two independently normalized groups merge by taking their larger maximum and multiplying each group's $z$ and $u$ by the corresponding exponential correction before adding. The common shifted factor cancels, proving that $u/z$ is equivalent in exact arithmetic. Tiled attention uses that identity to avoid materializing the whole score matrix in slow memory. Work still grows quadratically in dense sequence length. KV paging addresses a different bottleneck: allocate cached rows in blocks and track block tables when active sequences have different lengths. Sharing a prefix requires matching the model and token context policy, and cached data benefits only repeated work. A scheduler balances prefill, decode, arrival patterns, and memory.

RoPE rotates coordinate pairs by position-dependent angles. In the dot product, the transpose of one rotation composes with the other to expose a relative angle. BPE learns symbol merges, WordPiece scores candidate vocabulary pieces according to its training recipe, and Unigram starts with candidates then uses likelihood-based pruning and segmentation. Distinguish tokenizer training from deterministic encoding. Beam search is approximate at finite beam width; constrained decoding masks transitions that cannot advance its grammar state. Speculative decoding uses a cheap proposal and a target verification rule; matching the target distribution requires the specific acceptance and correction scheme.

## Other computational tradeoffs

Reverse autodiff applies accumulated adjoints in reverse topological order. For $y=x^2+x$, both uses contribute to $dy/dx$. Checkpointing saves selected intermediate states and recomputes others, trading memory for work. SGD with momentum accumulates a moving direction; Adam tracks first and second moments, and AdamW decouples weight decay from the adaptively rescaled gradient. Regression, tree ensembles, PCA and density clustering need separate fitting and evaluation contracts. GNN aggregation collects neighbor messages, often by permutation-invariant reducers. A mean can erase multiplicity. Bellman value updates combine immediate reward with future discounted value; for finite discounted problems the optimality operator contracts in the sup norm. All-reduce supplies the same aggregate on each participant, while reduce-scatter yields shards. Pipeline parallelism can leave bubbles under small microbatch counts. Tensor parallelism trades model-memory capacity against interconnect traffic.

See the [worked reduction problem](../../05_PROBLEM_ENCYCLOPEDIA/RESEARCH_WORKED_PROBLEMS.md) and the source case records. GPU execution, new distributed AI implementations, and complete ML units remain pending.

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
