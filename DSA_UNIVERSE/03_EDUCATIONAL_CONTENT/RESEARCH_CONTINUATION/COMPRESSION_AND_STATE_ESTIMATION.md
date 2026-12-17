# Reordering for compression, and updating a hidden state

A library stores daily lists of borrowed titles. The same phrases recur, but they do not recur as adjacent symbols. A transform that changes adjacency while preserving the original stream can help a later encoder. The same library also has a cart robot that measures its position noisily. To infer position it transforms evidence into a state distribution, but this time it intentionally discards detail under a model.

## A reversible change of neighborhood

Append a unique sentinel, then sort rotations and read their last symbols. Sorting by context groups symbols with similar following text. In a repeated string that produces longer runs, which a run-oriented encoder may exploit. The transform alone leaves the symbol count and length essentially unchanged. A random input need not present long runs. To invert, the first column is simply the sorted multiset of last-column symbols. Label repeated characters by their rank among equal characters from top to bottom. Stable order among matching characters identifies the same occurrence in both columns: moving a last-column symbol to the front shifts a rotation one position backwards, and the remainder of its comparison key is the old rotation prefix. LF mapping therefore steps backwards in the original string.

```{.python #PY-BWT-REFERENCE-001}
from collections import Counter

def bwt_reference(text):
    if "\0" in text:
        raise ValueError("the input cannot contain the sentinel")
    with_end = text + "\0"
    rotations = sorted(with_end[i:] + with_end[:i] for i in range(len(with_end)))
    return "".join(row[-1] for row in rotations)

def unbwt_reference(last_column):
    if last_column.count("\0") != 1:
        raise ValueError("exactly one sentinel is required")
    counts = Counter(last_column)
    offsets = {}
    preceding = 0
    for symbol in sorted(counts):
        offsets[symbol] = preceding
        preceding += counts[symbol]
    occurrence = Counter()
    links = []
    for symbol in last_column:
        links.append(offsets[symbol] + occurrence[symbol])
        occurrence[symbol] += 1
    start = row = last_column.index("\0")
    backwards = []
    for _ in range(len(last_column)-1):
        row = links[row]
        if row == start:
            raise ValueError("malformed transform: disconnected LF cycles")
        backwards.append(last_column[row])
    if links[row] != start:
        raise ValueError("malformed transform: missing cycle closure")
    return "".join(reversed(backwards))
```

The contract is Python strings excluding NUL on encoding, with a valid terminated transform on decoding. Code points determine order. The sentinel NUL is lexicographically first. The empty input yields the sentinel alone. The rotation implementation uses $O(n^2)$ storage and up to $O(n^2\log n)$ character work for comparisons, and is intended for short fixtures. A suffix array can eliminate the full rotation table. Inverse costs $O(n+\sigma\log\sigma)$, under constant-average map operations, with $\sigma$ distinct symbols and $O(n+\sigma)$ storage. An adversarial malformed column with one sentinel can still decompose into multiple cycles. Walking a single $n$-step cycle and validating its closure catches that condition. The algorithm does not normalize Unicode, and ordering must be consistent on both ends.

After the transform, move-to-front encoding makes repeats tend to produce low ranks. Run-length encoding compresses repeated ranks. Huffman coding derives a prefix code from a frequency table by repeatedly combining the two least frequent nodes. Arithmetic coding instead updates an interval in proportion to a statistical model. Lempel–Ziv-style parsing can exploit repetitions without first sorting rotations. The original Burrows–Wheeler report describes block sorting and its place in a compression pipeline. To turn the transform into a search index, maintain occurrence ranks with checkpoints or a succinct rank structure and use [backward interval search](TRACEBACK_AND_BOUNDING_VOLUMES.md). A smaller rank sampling interval trades space for fewer symbols scanned per query.

## Predict a position, then let the sensor disagree

Assume position prior $x\sim N(\mu,P)$, and measurement $z=x+\eta$, with independent $\eta\sim N(0,R)$ and positive variances. Weighting the prior and measurement by precision gives posterior mean $(R\mu+Pz)/(P+R)$ and variance $PR/(P+R)$. Equivalently $K=P/(P+R)$ and $\mu'=\mu+K(z-\mu)$. Expanding the square terms in the two Gaussian exponents proves the result. If prior variance is 4 and sensor variance is 1, $K=0.8$. A prediction 10 corrected by a measurement 12 becomes 11.6, with posterior variance 0.8. Double-counting correlated readings as independent can make uncertainty falsely shrink. In the linear Kalman filter a dynamics model propagates state and covariance before such a measurement step. Nonlinear or multimodal models need a different approximation. A particle filter approximates a posterior with weighted samples and controls degeneracy by resampling. SLAM couples position and map estimation and must address correlations and data association.

In motion planning the state includes configuration, not simply Cartesian coordinates of a robot's center. An obstacle can forbid orientations at a point otherwise traversable. PRM constructs and queries a sampled roadmap. RRT grows toward samples, with collision checks for local extension. RRT* adds rewiring under an appropriate neighbor schedule. Asymptotically optimal means convergence in the stated model, not a guarantee that any finite run improves the current result. Grid-based D* Lite reuses search data after cost changes within a different graph representation. Compare two maps with the same visible footprint but different clearance, to show how the geometry model changes a planning guarantee.

## Numerical and quantum parallels

In numerical integration, reducing a step size can reduce discretization error but increase floating-point work and accumulated rounding. Monte Carlo mean estimates have standard error proportional to $n^{-1/2}$ under independent samples with finite variance; correlated samples change effective sample size. Barnes–Hut uses an opening criterion to decide when a multipole-like approximation is adequate for far-away cells. A spatial tree's memory layout and distribution matter alongside the expected complexity. A finite-difference discretization converts derivatives into neighboring-value equations. Convergence depends on consistency and stability assumptions for the selected problem. Financial simulations add model and calibration risk: confidence intervals for the simulation mean do not quantify error from a mis-specified dynamics model.

Quantum phase estimation works from an eigenstate hypothesis. Controlled powers accumulate relative phases and an inverse QFT decodes them. For a phase exactly representable in $t$ binary fraction bits the ideal measurement returns its integer encoding. For other phases there is a distribution near the scaled phase. A simple lab can simulate that small distribution classically without making a hardware speed claim. Grover amplifies a marked subspace in an oracle model. Shor's period-finding uses arithmetic circuits, whose realization and error-correction costs must be stated separately from the asymptotic result. Noise, input preparation and readout matter on hardware. VQE and QAOA use hybrid optimization and should be assessed against classical baselines for the workload at hand.

See the [V6 lab contract](../../08_INTERACTIVE_EXPERIENCES/V6_LAB_CONTRACTS.md) and [source inspection](../../06_ENGINEERING_ENCYCLOPEDIA/CASE_STUDIES/V6_CONTINUATION_EVIDENCE.md).

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
