# Tries, Radix Trees, Suffix Arrays, and Suffix Automata

**Canonical ID:** `DS-TRIE-SUFFIX-001` | **Phase:** E | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)

## 1. Tries & Radix Trees (Compressed Prefix Trees)
- **Standard Trie:** Stores strings character-by-character along root-to-node paths. Lookup/prefix queries take $O(|P|)$ time—**completely independent of the number of stored words $N$**! Ideal for autocomplete, IP longest-prefix routing, and spellcheckers.
- **Radix Tree / Patricia Trie:** Compresses chains of single-child nodes into single multi-character edges, slashing pointer overhead. Powers the **Linux Kernel page cache (`xarray` / radix tree)**, **Redis Streams (`rax`)**, and **HTTP router libraries** (`httprouter`, `Fastify`).

## 2. Suffix Array + Kasai's LCP Array ($O(n \log n)$ Build, $O(|P| \log n)$ Search)
A **Suffix Tree** answers arbitrary substring queries in $O(|P|)$ time, but consumes ~20–40 bytes per character. A **Suffix Array `SA`** stores simply the sorted starting indices of all $n$ suffixes of $S$ (just **4 bytes per character**!), paired with **Kasai's $O(n)$ LCP (Longest Common Prefix) array**:
- Counts **distinct substrings** of $S$ in $O(n)$: $\frac{n(n+1)}{2} - \sum \text{LCP}[i]$.
- Finds the **longest repeated substring** in $O(n)$: simply $\max_i \text{LCP}[i]$!

## 3. Suffix Automaton (SAM — Blumer et al., 1985)
The minimal deterministic finite automaton (DFA) recognizing **every suffix** (and hence every substring) of $S$. Remarkably, even though a string has $O(n^2)$ substrings, its Suffix Automaton has at most **$2n - 1$ states and $3n - 4$ transitions**, constructed online in $\Theta(n)$ time!
- **Verified Execution:** `test_32_trie_and_suffix_array` tests Trie prefix counting, Suffix Array construction, Kasai LCP, and distinct-substring counting against brute-force sets.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`).
- **Visuals & Micro-Interactions:** Interactive SVG tree/graph canvas with step-by-step state replay, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX panels, and multi-language code tabs (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark design tokens; WCAG 2.2 AA contrast, keyboard focus rings, `prefers-reduced-motion` static fallback, and loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
