# Networking, Congestion Control, Rate Limiting, and Browser/Web Algorithms

**Canonical ID:** `NET-WEB-ALG-001` | **Internal Milestone:** V8 (Phase H) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)

## 1. Internet Packet Forwarding: Longest Prefix Match (LPM)
Core routers forward $100\text{M+}$ packets/sec by matching a 32-bit IPv4 (or 128-bit IPv6) destination against ~1 million BGP prefixes (`10.0.0.0/8` vs. `10.1.2.0/24`)—returning the **most specific (longest) matching prefix**. Implemented in $O(W)$ ($W \le 32$) via **Compressed Binary/Multi-Bit Radix Tries (DIR-24-8 / Poptrie)** and hardware TCAMs.

## 2. Rate Limiting & TCP Congestion Control
- **Token Bucket vs. Leaky Bucket vs. Sliding Window Log:** Token Bucket refills at rate $r$ up to burst capacity $B$, permitting controlled short bursts while enforcing long-term average rate $r$ (Envoy, NGINX, AWS API Gateway).
- **TCP Congestion Control Evolution:** Classic **AIMD** (Additive Increase, Multiplicative Decrease on packet loss — Reno) $\to$ **CUBIC** (Linux default for years, cubic window recovery) $\to$ **BBR (Bottleneck Bandwidth and Round-trip propagation time, Google 2016)** which probes bandwidth and min-RTT directly instead of filling router buffers until packet drop ("bufferbloat").

## 3. Browser Engine & Frontend Algorithms
- **CSS Selector Matching (Right-to-Left Bloom Filter Pruning):** Browsers match selectors right-to-left (`.card > ul li a` starts at `<a>`!) and maintain ancestor **Bloom Filters** to reject non-matching rules in $O(1)$.
- **Virtual DOM Reconciliation (`React Fiber`):** Exact general tree edit distance is $O(n^3)$; React reduces reconciliation to **$O(n)$** via two domain heuristics: (1) different element types tear down the subtree, and (2) stable `key` hash maps match reordered sibling lists in linear time.
- **Verified Execution:** `test_v8_05_lpm_trie_and_token_bucket` verifies IPv4 Longest Prefix Match Trie resolution and Token Bucket burst/refill rate limiting.
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** Standard 3-column desktop reading shell (outline left, prose + systems lab center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search.
- **Interactive Modules:** Tabs for `[Systems Mystery]` | `[Algorithms & Invariants]` | `[Verified Reference Code]` | `[Production Source Evidence]` | `[Worked Problems]`; light/dark tokens (`design-tokens.json`); WCAG 2.2 AA contrast, keyboard navigation, `prefers-reduced-motion` fallback.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
