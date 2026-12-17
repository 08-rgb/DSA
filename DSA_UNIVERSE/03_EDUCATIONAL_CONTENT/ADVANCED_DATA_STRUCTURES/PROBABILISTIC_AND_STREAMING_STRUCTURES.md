# Probabilistic & Streaming Data Structures — Bloom Filters, HyperLogLog, Count-Min Sketch, and Skip Lists

**Canonical IDs:** `DS-BLOOM-001`, `DS-HYPERLOGLOG-001`, `DS-COUNTMIN-001`, `DS-SKIPLIST-001` | **Evidence:** The legacy harness exercises Bloom filter and skip list behavior. Exact article-code equivalence is still under review.
**Primary Sources:**
- B. H. Bloom (1970), *CACM* 13(7):422–426 (`https://crystal.uta.edu/~mcguigan/cse6350/papers/Bloom.pdf`).
- P. Flajolet, É. Fusy, O. Gandouet, F. Meunier (2007), *"HyperLogLog,"* *DMTCS* (`https://algo.inria.fr/flajolet/Publications/FlFuGaMe07.pdf`).
- G. Cormode & S. Muthukrishnan (2005), *"An Improved Data Stream Summary: The Count-Min Sketch,"* *J. Algorithms* 55:58–75 (`https://dsf.berkeley.edu/cs286/papers/countmin-latin2004.pdf`).
- W. Pugh (1990), *"Skip Lists: A Probabilistic Alternative to Balanced Trees,"* *CACM* 33(6):668–676 (`https://15721.courses.cs.cmu.edu/spring2018/papers/08-oltpindexes1/pugh-skiplists-cacm1990.pdf`).

## 1. Bloom Filters — Sub-Linear Membership with Zero False Negatives
With $m$ bits, $n$ inserted keys, and $k$ independent hashes, the optimal hash count is $k = \frac{m}{n}\ln 2 \approx 0.693\frac{m}{n}$, yielding a false-positive probability $p \approx (1 - e^{-kn/m})^k \approx (0.6185)^{m/n}$. At **10 bits per inserted key** ($k=7$), the independent-uniform-probe model predicts about 0.82% false positives. Actual probe correlations, filter occupancy and engine configuration can change that rate. Storage engines such as RocksDB and Cassandra use Bloom filters to avoid some reads for absent keys, subject to their configuration.

## 2. HyperLogLog — Counting Billions in 1.5 Kilobytes
How do you count distinct visitors across $10^9$ events without storing a 32 GB hash set? Hash each item uniformly to a 64-bit integer and observe the **position $\rho$ of the leftmost 1-bit**: seeing $k$ leading zeros happens with probability $2^{-k}$, hinting at $\approx 2^k$ distinct items.
- To crush variance, HyperLogLog splits the stream into $m = 2^p$ registers (e.g., $m = 2048$, using 6 bits each $\approx 1.5\text{ KB}$) and takes the **harmonic mean** of $2^{M[j]}$:
$$\hat{E} = \alpha_m \, m^2 \left(\sum_{j=1}^{m} 2^{-M[j]}\right)^{-1}, \qquad \text{Relative Standard Error} \approx \frac{1.04}{\sqrt{m}}.$$
- Used natively in Redis (`PFADD`/`PFCOUNT`), BigQuery (`APPROX_COUNT_DISTINCT`), and ClickHouse.

## 3. Count-Min Sketch — Heavy Hitters in High-Speed Streams
Maintains a $d \times w$ integer table with $d$ pairwise-independent hash functions. To increment $x$, add $1$ to `table[r][h_r(x)]` for all $r \in [0, d)$. To query $f(x)$, return $\min_r \text{table}[r][h_r(x)]$.
- Because counts only ever collide *upward*, $\hat{f}(x) \ge f(x)$ always (never underestimates).
- Setting $w = \lceil e / \epsilon \rceil$ and $d = \lceil \ln(1/\delta) \rceil$ guarantees $\hat{f}(x) \le f(x) + \epsilon \|a\|_1$ with probability $\ge 1 - \delta$.

## 4. Skip Lists — Lock-Free Ordered Sets via Coin Flips
Instead of deterministic rotations, Skip Lists promote each inserted node upward with probability $p$ (typically $1/2$ or $1/4$), forming express lanes of expected height $O(\log n)$. Because updates only mutate forward pointers locally without global tree rotations, Skip Lists power Redis Sorted Sets (`ZSET`) and LevelDB/RocksDB `MemTable`s.
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
