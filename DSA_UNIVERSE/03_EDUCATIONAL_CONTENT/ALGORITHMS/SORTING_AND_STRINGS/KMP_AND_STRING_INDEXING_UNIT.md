# KMP Prefix Function, Suffix Arrays, and Exact String Indexing

**Canonical ID:** `alg.kmp` | **Maturity Level:** Level 8 (`verified_executed` in `test_10_kmp_string_matching`)  
**Primary Source:** D. E. Knuth, J. H. Morris, V. R. Pratt (1977), *"Fast Pattern Matching in Strings,"* *SIAM J. Comput.* 6(2):323–350 (`https://www.cs.jhu.edu/~misha/Spring23/Knuth77.pdf`).

## 1. The Core Insight: Never Re-Scan Text Characters
Naive substring matching takes $O(nm)$ on inputs like text `aaaaaaaa...b` and pattern `aaaaab` because every mismatch rewinds the text pointer back to `i - j + 1`. KMP observes that if we matched `pattern[0..j-1]` before mismatching at `j`, we **already know** the last `j` characters of the text! The longest proper prefix of `pattern[0..j-1]` that is also a suffix—stored in the **prefix function** $\pi[j-1]$—tells us the exact fallback state without ever moving the text pointer backward.

## 2. Formal Prefix Function & Potential Proof of $O(n + m)$ Time
```python
def kmp_prefix(pattern: str) -> list[int]:
    pi = [0] * len(pattern)
    j = 0
    for i in range(1, len(pattern)):
        while j > 0 and pattern[i] != pattern[j]:
            j = pi[j - 1]
        if pattern[i] == pattern[j]:
            j += 1
        pi[i] = j
    return pi
```
- **Amortized Potential Proof:** Let $\Phi = j$. In each outer loop iteration ($m-1$ total), $j$ increases by **at most 1**. Every iteration of the inner `while` loop strictly decreases $j$ by at least 1, and $j \ge 0$ always. Therefore the inner `while` loop executes **at most $m - 1$ times across the entire algorithm**, proving strict $\Theta(m)$ preprocessing and $\Theta(n)$ search!
- **Verification Status:** `verified_executed` (`test_10_kmp_string_matching`, verified on canonical `"ababaca"` $\to [0,0,1,2,3,0,1]$ and overlapping matches).

## 3. Beyond Single-Pattern Matching
- **Aho–Corasick Automaton:** Generalizes KMP onto a Trie with failure links to match $k$ patterns simultaneously in $O(n + \sum |p_i| + \text{matches})$ (antivirus signatures, intrusion detection, content filters).
- **Rabin–Karp Rolling Hash:** $O(n + m)$ expected time via polynomial rolling hash; shines in 2D pattern matching and plagiarism/chunk deduplication (e.g., `rsync` / content-defined chunking).
- **Suffix Array + LCP Array & FM-Index (Burrows–Wheeler Transform):** Indexes an entire human genome ($3 \times 10^9$ base pairs) in ~2–4 GB of RAM to answer arbitrary substring queries in $O(|P|)$ time (`Bowtie`, `BWA-MEM`).
---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
