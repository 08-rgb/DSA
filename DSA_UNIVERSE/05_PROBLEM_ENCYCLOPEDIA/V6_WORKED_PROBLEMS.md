# Worked problems for the continuation

The following records are linked from [the interactive contracts](../08_INTERACTIVE_EXPERIENCES/V6_LAB_CONTRACTS.md). Keep the original statement on its source site, and show the local summary with constraints and a progressively revealed hint ladder.

## Prime Sieve (Kattis `primesieve`)

[Official statement](https://open.kattis.com/problems/primesieve). Given $1\le n\le10^8$ and up to 20,000 queries $x\in[1,n]$, return the prime count through $n$ followed by a primality flag for each query. The posted memory limit is 50 MB. Prerequisites are integer division, the least-factor proof and [prime enumeration](../03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION/PRIMES_AND_FINITE_FIELDS.md).

**Discovery.** First test every number by trial division. When you see a composite, ask how many later composites have the same known prime factor. Next, omit even slots entirely, and explain why an odd prime's odd multiples are spaced by $2p$. Finally, begin marking at $p^2$. Lower multiples have smaller factors. Pseudocode: initialize odd composite flags, mark from each unflagged odd base, count primes, then answer each query by a flag lookup. The least prime factor proof covers every odd composite and protects each prime.

```{.cpp #CPP-KATTIS-PRIME-001}
#include <iostream>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);
    int limit, queries;
    if (!(std::cin >> limit >> queries)) return 0;
    std::vector<bool> composite(limit / 2 + 1, false);
    for (int p = 3; p <= limit / p; p += 2) {
        if (!composite[p / 2]) {
            for (int multiple = p * p; multiple <= limit; multiple += 2 * p) {
                composite[multiple / 2] = true;
            }
        }
    }
    int count = limit >= 2;
    for (int x = 3; x <= limit; x += 2) count += !composite[x / 2];
    std::cout << count << '\n';
    while (queries--) {
        int x;
        std::cin >> x;
        std::cout << (x == 2 || (x > 2 && x % 2 && !composite[x / 2])) << '\n';
    }
}
```

It uses $O(n\log\log n+q)$ time and $O(n)$ bits on the tested packed C++ specialization. The standard specializes `vector<bool>` with storage optimization latitude; measure actual runtime memory before claiming limits on other targets. A segmented alternative needs only base primes and one segment if queries can be sorted and answered while visiting their windows, but it needs an output-order map. Trial division per query alone omits the required total count. Edge fixtures: $n=1$ with query 1, $n=2$ with queries 1 and 2, $n=49$ with queries 49, 47 and 50 excluded by the contract. Zoom into odd slot indices and highlight why index zero represents 1, which is handled separately.

## Convolution (AtCoder Library Practice Contest F)

[Official statement](https://atcoder.jp/contests/practice2/tasks/practice2_f?lang=en). Given two nonempty coefficient arrays of length up to 524,288, return their product coefficients modulo 998244353. Every input coefficient is in $[0,998244353)$. Prerequisites are [coefficient convolution and the NTT](../03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION/POLYNOMIALS_AND_GEOMETRY.md) and [butterfly structure](../03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION/TRANSFORMS_AND_LINEAR_SYSTEMS.md).

**Discovery.** Count coefficient pairs for short lists. Next ask what happens when the permitted lengths both reach $2^{19}$. Multiplying at each evaluation point lets a product become pointwise. To retain a linear product, round the output length up to a power of two before choosing a root. A sufficient root exists because $998244353-1$ is divisible by $2^{23}$. Pseudocode: pad, bit-reverse, apply modular butterflies, multiply pointwise, apply inverse butterflies and normalize, truncate to original product length. This is `PY-NTT-001`. The DFT inversion follows the finite-field geometric sum because the transform length is invertible modulo the prime. Work is $O(L\log L)$ modular operations and memory $O(L)$ for padded length $L$. Sparse products can use pairs of nonzero terms instead. A split-coefficient complex FFT is another alternative, with rounding error and reconstruction to validate. An original test $[1,2]\ast[4,3]=[4,11,6]$ exposes padding errors, while $[p-1]\ast[2]=[p-2]$ exposes missing reduction. Display coefficient-pair shading next to the spectrum and bit-reversal table. The Python demonstration passes locally executed tests; judge timing at published maximum length was not verified.

## Edit Distance (CSES 1639)

[Official statement](https://cses.fi/problemset/task/1639). Return the minimum unit-cost insertions, deletions and substitutions that turn one uppercase string into another. Each official string length is between 1 and 5000. Prerequisites are prefix DP and [alignment modes](../03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION/TRACEBACK_AND_BOUNDING_VOLUMES.md).

**Discovery.** An edit script can be exponential to enumerate. Its last operation has only three meaningful prefix choices. Let $D_{ij}$ be the smallest cost for the first $i$ and $j$ characters. Deleting costs $D_{i-1,j}+1$, inserting costs $D_{i,j-1}+1$, and pairing costs $D_{i-1,j-1}+[a_i\ne b_j]$. Boundaries are distances to an empty string. The prefix-alignment representation is equivalent to edit scripts by reading pairs and gaps in order. The last-step argument supplies a feasible extension for every candidate and a lower bound for every alignment by its last step. Pseudocode: initialize the first row, compute the next row left to right, then swap two rows. This retains the old and current neighbors. To reconstruct an edit script, keep predecessor choices or use a divide-and-conquer reconstruction. Bit-parallel methods can improve distance computation under different complexity assumptions. Banded DP is justified if a known small edit budget bounds diagonal deviation, or when explicitly computing a threshold decision.

```{.go #GO-CSES-EDIT-001}
package main

import (
    "bufio"
    "fmt"
    "os"
)

func editDistance(a, b string) int {
    if len(b) > len(a) {
        a, b = b, a
    }
    prev, row := make([]int, len(b)+1), make([]int, len(b)+1)
    for j := range prev {
        prev[j] = j
    }
    for i := 1; i <= len(a); i++ {
        row[0] = i
        for j := 1; j <= len(b); j++ {
            cost := 0
            if a[i-1] != b[j-1] {
                cost = 1
            }
            row[j] = min(prev[j]+1, row[j-1]+1, prev[j-1]+cost)
        }
        prev, row = row, prev
    }
    return prev[len(b)]
}

func main() {
    input := bufio.NewReader(os.Stdin)
    var a, b string
    if _, err := fmt.Fscan(input, &a, &b); err != nil {
        return
    }
    fmt.Println(editDistance(a, b))
}
```

Go 1.21 or newer is required for the builtin `min`. Complexity $O(nm)$ time and $O(\min(n,m))$ auxiliary space. Indexing is by bytes and satisfies the official uppercase ASCII contract. For general Unicode, a rune or grapheme policy changes both the representation and the distance. Test `ABCD → ABD` (1), `ABC → BCA` (2) and identical strings (0). `ABC → BCA` makes positionwise replacement alone lose. Show all three transition arrows and gray out predecessor rows discarded by rolling storage.

## Two pottery exhibits (original retrieval challenge)

Query vector $(1,0)$, indexed vectors $(2,0),(1,1),(1,-1),(0,1)$, and eligibility indices $\{1,2,3\}$. Return the two closest eligible records by squared Euclidean distance, breaking ties by original index. [The oracle chapter](../03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION/RETRIEVAL_AND_ATTENTION_ORACLES.md) defines the API. Start by scoring and sorting all rows. Observe that the closest two global candidates include original index 0 under the tie rule. Filtering them afterwards leaves just one eligible candidate. Instead filter before scoring and retain the two best keys. Pseudocode: visit eligible entries, insert until heap capacity, conditionally replace the worst, sort final keys. The bounded-heap invariant proves the answer $[(1,1),(1,2)]$. Sorting the eligible candidates is a simple independent algorithm, with $O(M\log M)$ ranking time versus $O(M\log(1+k))$ for the heap. Change the last row to $(1,0)$ and predict answer $[(0,3),(1,1)]$. For $k=0$ the answer is empty. In the lab expose every rejected candidate and calculate recall against the exact filtered set.

## Two planners, one query (original systems challenge)

Given base row counts $[10,100,1000]$ and pair estimates $1,100,500$ in mask order 3, 5, 6, use the cost contract in [the join planner chapter](../03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION/PLANS_AND_LIVENESS.md). Find the cheapest left-deep plan and predict a model change that reverses the first two selected tables. Hints: each prefix costs its first scan plus pair checks; compare all six orders; compress equal subsets into one best prefix. The correct minimum is 2010 with order 0,1,2. If the singleton scan cost for index 0 were higher than index 1 with the rest fixed, the cheaper first table would reverse. Increasing the pair estimate for mask 3 to 300 instead changes which pair is preferred. Enumerating orders gives an $O(n!n)$ independent oracle. The recurrence proved in the chapter gives an $O(n2^n)$ answer. Visualize estimated size and cost in separate columns to avoid treating them as the same quantity.

[Creative and Implementation Freedom](../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
