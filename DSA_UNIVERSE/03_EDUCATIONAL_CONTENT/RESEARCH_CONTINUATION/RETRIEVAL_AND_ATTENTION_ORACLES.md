# Build the answer key before measuring a fast search

A museum offers recommendations across thousands of items, but a visitor selects only pottery from a particular century. The faster search returns a full list before filtering and only two items after. Did it lose useful neighbors, or do only two candidates exist? An exact filtered answer key distinguishes these failures.

## Exact top-k with a deterministic tie rule

Assume embeddings have equal finite dimension. A brute-force reference computes all eligible scores, sorts by distance then index and returns the first $k$. A bounded heap keeps the same keyed order, with its root the worst retained item. Induct on eligible candidates: inserting below capacity keeps all seen, and otherwise either the new pair displaces the maximal retained pair or it is outside the first $k$. Sorting the retained heap restores reading order. Stable IDs can be used in place of row index if their ordering contract is declared. Squared Euclidean distance is monotone in Euclidean distance. On unit-normalized vectors it equals $2-2\langle x,y\rangle$, but normalizing changes the meaning of Euclidean distance. Max inner product can favor a large magnitude. Cosine is undefined at the zero vector.

```{.python #PY-EXACT-FILTERED-TOPK-001}
from heapq import heappush, heapreplace
from math import fsum, hypot, isfinite

def exact_topk(query, vectors, k, metric="l2", eligible=None):
    if k < 0 or metric not in {"l2", "ip", "cosine"}:
        raise ValueError("invalid k or metric")
    if not query or not all(isfinite(v) for v in query):
        raise ValueError("query must be finite and nonempty")
    norm_q = hypot(*query) if metric == "cosine" else 1.0
    if norm_q == 0 or not isfinite(norm_q):
        raise ValueError("undefined query norm")
    heap = []
    for index, row in enumerate(vectors):
        if eligible is not None and index not in eligible:
            continue
        if len(row) != len(query) or not all(isfinite(v) for v in row):
            raise ValueError("eligible row has invalid coordinates")
        if metric == "l2":
            distance = fsum((a - b) * (a - b) for a, b in zip(query, row))
        elif metric == "ip":
            distance = -fsum(a * b for a, b in zip(query, row))
        else:
            norm_row = hypot(*row)
            if norm_row == 0 or not isfinite(norm_row):
                raise ValueError("undefined row norm")
            distance = 1.0 - fsum((a / norm_q) * (b / norm_row)
                                 for a, b in zip(query, row))
        if not isfinite(distance):
            raise ValueError("nonfinite distance")
        if k == 0:
            continue
        entry = (-distance, -index)
        if len(heap) < k:
            heappush(heap, entry)
        elif entry > heap[0]:
            heapreplace(heap, entry)
    return sorted((-distance, -index) for distance, index in heap)
```

The contract is finite numeric inputs of magnitudes for which arithmetic stays finite, $k$ a nonnegative integer, and eligibility as a membership container evaluated before scoring. The result contains `(distance, row_index)` pairs, with negative inner product used as a minimization key. Floating-point keys can near-tie. Keep the same arithmetic and tie policy for the reference and explain tolerances when comparing platforms. Complexity $O(N+Md+M\log(1+k)+k'\log(1+k'))$ for $N$ rows, $M$ eligible rows, dimension $d$, and $k'=\min(k,M)$, assuming constant membership cost. Space $O(k'+d)$ including temporary score work. A list of eligible IDs as a membership container can raise cost; a boolean mask or set changes that tradeoff.

For filtered recall@$k$, compare returned IDs to the first $k'$ exact eligible IDs, divided by $k'$. An empty eligible set needs an explicit undefined or separate reporting policy. Duplicate returned IDs do not boost recall. HNSW uses multiple graph layers and greedy and bounded neighborhood searches. IVF searches selected coarse buckets and can miss candidates in an unprobed bucket. Product quantization compresses subvectors in exchange for approximate distances. Contrast prefiltering, filtered traversal and postfiltering on the same eligibility sets, by measuring eligible count, recall, latency percentiles and memory alongside build settings. The original HNSW paper's results describe its workloads and cannot establish today's behavior on a different embedding distribution.

## Grouped attention with no materialized KV repetitions

A decoder has four query heads but two key/value heads. Heads 0 and 1 share group 0, and heads 2 and 3 share group 1. Explicitly repeating KV heads enables reuse of a basic attention implementation and provides a simple cross-check. It would also spend memory on copies. Instead map query head $h$ to $\lfloor h/g\rfloor$ with group size $g=H_q/H_{kv}$. A row score is a scaled dot product $s_j=q\cdot k_j/\sqrt d$. To compute softmax stably, subtract $m=\max_j s_j$ from every visible score. This factors the same $e^{-m}$ out of numerator and denominator. Invisible keys never enter that maximum or denominator. A fully masked row has no probability distribution; this lab specifies an all-zero output.

```{.python #PY-GROUPED-ATTENTION-001}
from math import exp as real_exp, fsum, sqrt

def grouped_attention(queries, keys, values, visible):
    head_count, group_count = len(queries), len(keys)
    if not group_count or not head_count or head_count % group_count:
        raise ValueError("query head count must be a positive multiple of KV heads")
    if len(values) != group_count or not keys[0] or not keys[0][0]:
        raise ValueError("expected nonempty KV heads and key vectors")
    key_count, dimension = len(keys[0]), len(keys[0][0])
    if len(values[0]) != key_count or not values[0][0]:
        raise ValueError("expected matching nonempty value sequences")
    value_dim = len(values[0][0])
    if any(len(head) != key_count or any(len(row) != dimension for row in head)
           for head in keys):
        raise ValueError("inconsistent key shape")
    if any(len(head) != key_count or any(len(row) != value_dim for row in head)
           for head in values):
        raise ValueError("inconsistent value shape")
    if any(len(head) != len(visible) or any(len(row) != dimension for row in head)
           for head in queries):
        raise ValueError("query shape must match mask rows and key dimension")
    if any(len(row) != key_count for row in visible):
        raise ValueError("mask width must match keys")
    output = []
    heads_per_group = head_count // group_count
    scale = 1 / sqrt(dimension)
    for h, head in enumerate(queries):
        group = h // heads_per_group
        rows = []
        for query, allowed in zip(head, visible):
            indices = [j for j, keep in enumerate(allowed) if keep]
            if not indices:
                rows.append([0.0] * value_dim)
                continue
            scores = [scale * fsum(a * b for a, b in zip(query, keys[group][j]))
                      for j in indices]
            high = max(scores)
            weights = [real_exp(s - high) for s in scores]
            denominator = fsum(weights)
            rows.append([fsum((weight / denominator) * values[group][j][v]
                              for weight, j in zip(weights, indices))
                         for v in range(value_dim)])
        output.append(rows)
    return output
```

The fixture is for finite inputs and representable intermediate dot products, one batch, a shared explicit boolean mask and no dropout. It accepts zero query tokens. Work in the dense case is $O(H_q QK(d+d_v))$ and extra storage excluding returned rows is $O(K+d_v)$. The group mapping avoids KV duplication, but this CPU reference does not establish throughput of an accelerator kernel. With groups 0 and 1 containing single scalar values 7 and 9, four identical queries return 7, 7, 9, 9. If a causal query can see just the first key, the output is that key's value regardless of its score. Contrast that with cross-attention, where positions and visible source tokens can be from an encoder sequence.

## From the oracle to an actual stack

PyTorch's documented scaled-dot-product attention reference expresses group duplication, mask handling and scaling. It dispatches among implementations subject to backend conditions, which must be tested on the actual runtime. FlashAttention's paper describes an IO-aware tiled schedule that changes where intermediate values reside and performs the correct softmax normalization across blocks. PagedAttention's paper addresses KV cache block allocation and sharing. These are different layers: exact score computation, host/runtime scheduling, and cache allocation can be combined. Measure prefill time, time per output token, throughput and memory separately under a declared batch, prompt/output length, precision and load. Prefix caching only helps if the prefix and relevant model/runtime conditions match, and cache admission competes with capacity. Quantization changes arithmetic and memory; verify error as well as throughput.

GPU coalescing concerns the address pattern within a warp's memory requests. A tiled matrix product reuses loaded tiles before evicting them and must handle boundary tiles. Shared memory bank mapping, registers and block occupancy can move the bottleneck. With data parallelism, all-reduce synchronizes gradients across replicas. Tensor parallelism shards operations inside layers and can require collectives in the forward or backward pass. Pipeline parallelism introduces bubble and activation scheduling tradeoffs. A CPU correctness test for an associative scan permits comparing results with GPU output when hardware is available. Floating-point addition is only approximately associative, so declare the reduction tree or error bound.

Try the [filtered retrieval challenge and lab](../../05_PROBLEM_ENCYCLOPEDIA/V6_WORKED_PROBLEMS.md). See the [layer and evidence distinctions](../../06_ENGINEERING_ENCYCLOPEDIA/CASE_STUDIES/V6_CONTINUATION_EVIDENCE.md) and [design contracts](../../08_INTERACTIVE_EXPERIENCES/V6_LAB_CONTRACTS.md).

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
