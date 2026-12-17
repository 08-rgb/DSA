# Advanced String Algorithms — Rabin–Karp, Z-Algorithm, and Manacher's Palindrome Algorithm

**Canonical ID:** `ALG-STRINGS-ADV-001` | **Phase:** C | **Maturity Level:** Level 8 (`verified_executed` in V3 harness)  
**Primary Source:** G. Manacher (1975), *"A New Linear-Time 'On-Line' Algorithm for Finding the Smallest Initial Palindrome of a String,"* *JACM* 22:346–351.

## 1. Rabin–Karp Rolling Hash (1987)
Treats a string window of length $m$ as a base-$B$ polynomial modulo prime $M$: $H(s[0..m-1]) = \sum_{i=0}^{m-1} s[i] B^{m-1-i} \bmod M$. Sliding the window by 1 character updates the hash in **$O(1)$** by subtracting $s[i] B^{m-1}$, multiplying by $B$, and adding $s[i+m]$.
- **Engineering Insight:** Always verify hash matches (or use **double hashing** with two independent large primes $10^9+7$ and $10^9+9$) to defeat adversarial birthday collisions. Powers `rsync` content-defined chunking and 2D pattern matching.

## 2. The Z-Algorithm ($O(n)$ Prefix-Match Array)
Defines $Z[i]$ = length of the Longest Common Prefix between $S[0..]$ and $S[i..]$. Maintains the rightmost matched "Z-box" $[L, R]$:
- If $i \le R$, mirror inside the box: $Z[i] \ge \min(R - i + 1, Z[i - L])$ for free!
- Then expand $Z[i]$ character-by-character; whenever $i + Z[i] - 1 > R$, update $[L, R]$.
- **Amortized Proof:** Every successful character comparison in the `while` loop strictly advances $R$, and $R \le n$, so at most $2n$ comparisons occur in total! Running Z on `pattern + "#" + text` finds all occurrences in $O(n+m)$.

## 3. Manacher's Algorithm — All Palindromic Substrings in $O(n)$
Naive center-expansion takes $O(n^2)$ on `"aaaaaa..."`. Manacher (1975) interleaves sentinel characters (`"aba"` $\to$ `"^#a#b#a#$"`) so **every odd and even palindrome becomes odd-centered**, then maintains the rightmost palindrome $[C - R, C + R]$:
- For any $i < C + R$, its mirror $i' = 2C - i$ already has radius $P[i']$, giving $P[i] \ge \min(C + R - i, P[i'])$ without re-checking a single character inside the mirror!
- Again, $C + R$ only moves rightward $\implies \Theta(n)$ exact linear time.
- **Verified Execution:** `test_27_rabin_karp_z_manacher` differential-tests Rabin–Karp, Z-Algorithm, and Manacher's longest palindrome against brute-force $O(n^2)/O(n^3)$ references across randomized strings including all-equal adversarial strings.
## Website Presentation & Interaction Specification
- **Layout & Navigation:** Shared DSA Universe reading shell with collapsible outline, sticky breadcrumb, `Cmd+K` hybrid search, and right-hand **Direct-Reference Quick Card** for experienced readers.
- **Tabs & Controls:** `[Discovery Story]` | `[Formal Math & Proofs]` | `[Code & APIs]` | `[Problems & Hints]` | `[Engineering Cases]` tabs; spoiler-free progressive hints (`Hint 1 -> Hint 2 -> Full Solution`) and "Try to Break It" counterexample toggle.
- **Visuals & Micro-Interactions:** Step-by-step interactive SVG trace animators, stick-figure margin doodles ("Curious Kai" & "Skeptical Mira"), KaTeX equation tooltips, and multi-language code panels (`Python [verified_executed]`, `C++`, `Rust`, `Java`).
- **Responsive, Theme & Accessibility:** 3-column desktop, 2-column tablet, stacked mobile; light/dark theme tokens; WCAG 2.2 AA contrast, keyboard step controls, `prefers-reduced-motion` support, and graceful loading/error states.

---

## Creative and Implementation Freedom

The implementing model and engineering team retain full creative, architectural, visual, pedagogical, and technical freedom when bringing this specification to life. You may improve layouts, refine visual hierarchies, invent superior interactive visualizers, optimize algorithms or storage engines, and expand examples—provided you preserve technical accuracy, verifiable citations, honest complexity/verification claims, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
