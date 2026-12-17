# A good match and a cheap intersection

**Units:** SPEC-ALIGN-LOCAL-001 and SPEC-BVH-SAH-001. **Display:** [Alignment and Hierarchy laboratories](../../08_INTERACTIVE_EXPERIENCES/RESEARCH_LABS.md).

## Find a shared passage

Two strings of archival catalog symbols have unrelated prefixes. A global alignment must account for every symbol. For a repeated passage, can we forget the prefixes and start again? Let $H_{i,j}$ be the best score of an alignment ending at the prefixes of lengths $i,j$, including the option of starting fresh. The last action is a paired symbol, gap in one string, gap in the other, or restart at zero. The maximum of the four scores gives the recurrence. Initialize row and column zero to zero. The best local alignment can finish in the interior, so retain the global maximum. Global Needleman–Wunsch instead forces a full-string alignment, initializing leading gaps with their accumulated cost and reading the bottom-right cell. For `XA` and `YA` with match $+2$, mismatch $-1$, gap $-2$, the best local score is 2 via `A/A`; the best global score is 1.

```{.python #PY-LOCAL-ALIGN-001}
def local_alignment_score(a, b, match=2, mismatch=-1, gap=-2):
    if match <= 0 or mismatch > 0 or gap >= 0:
        raise ValueError("expected positive match, nonpositive mismatch, negative gap")
    if len(a) < len(b):
        a, b = b, a
    previous = [0] * (len(b) + 1)
    best = 0
    for x in a:
        current = [0]
        for j, y in enumerate(b, 1):
            paired = previous[j - 1] + (match if x == y else mismatch)
            score = max(0, paired, previous[j] + gap, current[j - 1] + gap)
            current.append(score)
            best = max(best, score)
        previous = current
    return best
```

This computes only a score for symmetric linear gap and symbol costs. The recurrence's proof is induction in row-major order using the last action, and any chosen predecessor can be extended legally. A complete traceback needs stored predecessors, recomputation or a specialized divide-and-conquer method. The function uses $O(mn)$ time and $O(\min(m,n)+1)$ work space. A zero result includes an empty alignment. Affine penalties use separate states to distinguish opening and extending a gap. Linear and affine penalties can make different paths optimal. Biopython 1.85 `PairwiseAligner` supports global and local modes with documented scoring controls and automatic algorithm selection. Treat version, penalties, wildcard treatment, and result type as API contract. General alignment, string indexing and text compression are useful independent of application domain.

Hash indexes answer exact lookup; suffix arrays return a lexicographic range. A Burrows–Wheeler transform collects characters immediately preceding suffixes in sorted rotation order when an appropriate unique sentinel is used. A run-rich transformed string compresses well. In FM-index backward search, $C[c]$ counts characters smaller than $c$, and $\mathrm{Occ}(c,t)$ counts $c$ in the first $t$ transform slots. Prepending $c$ maps a half-open interval $[l,r)$ to $[C[c]+\mathrm{Occ}(c,l), C[c]+\mathrm{Occ}(c,r))$. Empty interval means absence; recovering positions requires suffix samples or a full suffix array. RLE favors long runs but can expand alternating data; Huffman assigns prefix-free code lengths optimized for symbol frequencies under its model; arithmetic coding encodes a sequence by repeated interval subdivision.

## Which boxes should a ray visit?

A museum rendering has a sculpture behind walls and twenty lamps around the room. Testing each triangle is correct but wasteful. A bounding volume hierarchy stores enclosing boxes around spatial groups. A ray that misses a parent's box misses every enclosed primitive. A ray intersecting multiple boxes may need to visit both, and for opaque nearest-hit queries a found hit can shorten the remaining ray. For a ray coordinate with direction zero, the axis slab passes only if the origin is inside that interval. Treat it explicitly rather than relying on zero multiplied by infinity.

A median centroid split balances count and helps control depth but may produce overlapping boxes. The surface area heuristic estimates child work by conditional hit probabilities and primitive costs:
$$
C_{\mathrm{split}}=C_t+
\frac{A_L}{A_P}N_L C_i+
\frac{A_R}{A_P}N_R C_i.
$$
The area ratio models a ray distribution and is a heuristic, especially for coherent camera rays. Given $A_P=100$, candidate A gives $A_L=A_R=45$ with $N_L=N_R=4$; candidate B gives areas 40 and 20 with counts 6 and 2. With $C_t=C_i=1$, costs are 4.6 and 3.8. Compare against leaf cost 8. Bucketed SAH approximates the candidate split set and avoids sorting once per possible split. PBRT 4e describes empirical choices, bucket costs and traversal layout in its BVH chapter. Measure build cost, memory, visit counts and ray distribution. A changed scene may need refitting or rebuilding.

Other geometric systems put different constraints on structure. A robotics planner searches configuration space; collision checks along the connecting motion are required even if endpoints are free. RRT explores by sampling and expansion, while RRT* rewires neighborhoods under hypotheses needed for its asymptotic optimality claims. A Kalman filter updates mean and covariance in its linear-Gaussian model; a particle filter approximates distributions with weighted samples. In simulation, Barnes–Hut groups far particles into multipole approximations and trades an opening criterion against force error. Finite differences approximate differential operators at sample locations; a discretized time evolution must separately meet its stability restriction.

## Evidence before speedups

ML-KEM is a standardized key-encapsulation mechanism based on module lattices. Its ciphertexts establish a shared secret under its interface, rather than serving as general plaintext encryption. Use the standardized construction and maintained implementation interfaces in practice. Quantum phase estimation estimates eigenphases using controlled powers and an inverse QFT. Grover's ideal query count is $O(\sqrt{N/M})$ with $M$ marked items under its oracle model, while the oracle cost and physical resources remain separate. VQE and QAOA use variational circuits with classical outer loops, and hardware benchmarks require device, problem, baseline and error accounting. See the [worked local-alignment problem](../../05_PROBLEM_ENCYCLOPEDIA/RESEARCH_WORKED_PROBLEMS.md). These adjacent domains are introductions, with standalone proofs, APIs and verified implementations still open.

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
