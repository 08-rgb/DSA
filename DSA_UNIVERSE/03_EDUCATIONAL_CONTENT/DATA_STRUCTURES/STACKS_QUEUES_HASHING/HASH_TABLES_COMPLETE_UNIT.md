# Hash Tables — Universal Hashing, Collision Resolution, SwissTable, and HashDoS Defense

**Canonical ID:** `ds.hash_table` | **Maturity Level:** Level 8 (`verified_executed` via `LRUCache` & `BloomFilter` hashing in harness)

## 1. First Principles: Compressing a Huge Universe Into a Small Array
Given a universe $U$ of possible keys (e.g., all 64-byte strings, $|U| = 2^{512}$) and a table of $m$ slots, a hash function $h: U \to \{0, \dots, m-1\}$ maps keys to array indices. Because $|U| \gg m$, **collisions are mathematically inevitable** (Pigeonhole Principle). A hash table's engineering excellence lives in two halves: (a) minimizing collision probability via **universal/random hashing**, and (b) resolving collisions with **cache-friendly memory layouts**.

## 2. Collision Resolution Architectures
| Strategy | Mechanism | Expected Probe Cost (Load $\alpha = n/m$) | Cache Behavior | Production Examples |
|---|---|---|---|---|
| **Separate Chaining** | Each bucket holds a linked list (or small tree) | $1 + \alpha$ (miss), $1 + \alpha/2$ (hit) | Pointer chasing per collision | Java `HashMap` (converts chain $\ge 8$ to Red-Black Tree) |
| **Linear Probing** | Probe $(h(k) + i) \bmod m$ | $\frac{1}{2}(1 + \frac{1}{(1-\alpha)^2})$ | Exceptional L1/L2 locality; suffers primary clustering as $\alpha \to 1$ | Go `map` (8-slot buckets), Python `dict` (compact index table) |
| **Robin Hood Hashing** | Steal slot from key with smaller probe distance ("rich to poor") | Same mean, **dramatically lower variance** | Fast early-exit on misses | Rust (historical), custom game engines |
| **SwissTable (`absl::flat_hash_map` / Rust `hashbrown`)** | 16-byte SIMD control-byte metadata storing 7-bit `H2` hash tags | Inspects **16 slots in 1 SSE2/NEON instruction** | Industry gold standard at $\alpha \le 0.875$ | Google Abseil, Rust `std::collections::HashMap` |
| **Cuckoo Hashing** | Two hash functions $h_1, h_2$; evict occupant to its alternate slot | **Worst-case $O(1)$ lookup** (at most 2 probes!) | Deterministic lookup latency | High-speed network routers, hardware switches |

## 3. Universal Hashing & HashDoS Security
A family $\mathcal{H}$ of hash functions is **universal** if for any distinct $x \neq y$, $\Pr_{h \in \mathcal{H}}[h(x) = h(y)] \le \frac{1}{m}$. Choosing $h$ randomly at startup guarantees expected $O(1)$ lookup on *every* fixed input—defeating adversarial **HashDoS** payloads that otherwise force $O(n^2)$ server stalls. Python 3.3+ (`PYTHONHASHSEED` + SipHash-1-3) and Rust (`SipHash-1-3`) randomize seeds per process specifically for this reason.

## 4. Load Factor, Resizing, and Deletion Tombstones
- In open addressing, deleting a key by clearing its slot to `EMPTY` **breaks probe chains** for keys inserted after it! Implementations must either insert a **`TOMBSTONE` marker** (cleaned during rehash) or perform **backward-shift deletion**.
- Geometric resizing (doubling $m$ when $\alpha > \alpha_{\max}$, typically $0.75$ or $0.875$) yields $O(1)$ amortized insertion via the same potential function $\Phi = 2n - m$ used for dynamic arrays.
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
