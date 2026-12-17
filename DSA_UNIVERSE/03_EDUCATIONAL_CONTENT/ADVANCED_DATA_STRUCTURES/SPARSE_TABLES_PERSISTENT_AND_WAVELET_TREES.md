# Sparse Tables, Persistent Segment Trees, Wavelet Trees, and Cuckoo Filters

**Canonical ID:** `DS-SPARSE-PERSIST-WAVELET-001` | **Phase:** E | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)  
**Primary Sources:**
- R. Grossi, A. Gupta, J. S. Vitter (2003), *"High-Order Entropy-Compressed Text Indexes"* (Wavelet Trees, surveyed in Mäkinen & Navarro `https://www.cs.helsinki.fi/u/vmakinen/papers/survey.pdf`).
- B. Fan, D. G. Andersen, M. Kaminsky, M. D. Mitzenmacher (2014), *"Cuckoo Filter: Practically Better Than Bloom,"* *CoNEXT 2014* (`https://www.cs.cmu.edu/~dga/papers/cuckoo-conext2014.pdf`).

## 1. Sparse Table — True $O(1)$ Range Minimum Queries (Static Arrays)
Precomputes `st[k][i]` = minimum over `[i, i + 2^k)` in $O(n \log n)$ time. Because $\min$ is **idempotent** ($\min(A \cup B)$ tolerates overlap!), any query $[L, R]$ is answered in **two table lookups ($O(1)$)** using $k = \lfloor \log_2(R - L + 1) \rfloor$:
$$\text{RMQ}(L, R) = \min\big(\text{st}[k][L],\; \text{st}[k][R - 2^k + 1]\big).$$

## 2. Persistent Segment Trees (Path Copying — Versioned History in $O(\log n)$ Space)
Whenever a point update modifies a leaf in a Segment Tree, only the **$O(\log n)$ ancestors along the root-to-leaf path** change; every other subtree is shared immutably with the previous version!
- **Flagship Application — Range $k$-th Smallest Element (`MKTHNUM` / CSES):** Build $n$ versioned frequency Segment Trees (`root[0..n]`) over coordinate-compressed values. Subtracting `root[R] - root[L-1]` answers "what is the $k$-th smallest number in subarray $A[L..R]$?" in **$O(\log n)$** time!

## 3. Wavelet Trees & Succinct Data Structures (Grossi et al., 2003)
A Wavelet Tree recursively partitions the alphabet $[0, \sigma)$ into lower/upper halves, storing **only a bitvector** (`0` = left child, `1` = right child) at each level with $O(1)$ `rank`/`select` support. In just $n \log_2 \sigma + o(n \log \sigma)$ bits (entropy-compressed!), it answers **range quantile ($k$-th smallest)**, **range frequency**, and **2D rectangle counting** in $O(\log \sigma)$ time.

## 4. Cuckoo Filters (Fan et al., 2014) — Better Than Bloom with Deletion
Stores compact $f$-bit **fingerprints** inside a 2-choice cuckoo hash table (typically 4 slots per bucket, achieving **95% load factor**). Uses **partial-key cuckoo hashing** ($i_2 = i_1 \oplus \text{hash}(\text{fingerprint})$) so displaced fingerprints relocate without needing the original key—supporting **dynamic deletion** and using **less space than Bloom filters** whenever target FPR $< 3\%$!
- **Verified Execution:** `test_33_sparse_table_and_persistent_segtree` verifies Sparse Table $O(1)$ RMQ and Persistent Segment Tree range $k$-th smallest queries across randomized arrays.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`).
- **Visuals & Micro-Interactions:** Interactive SVG tree/graph canvas with step-by-step state replay, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX panels, and multi-language code tabs (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark design tokens; WCAG 2.2 AA contrast, keyboard focus rings, `prefers-reduced-motion` static fallback, and loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
