# Mixing signals and building a fence

**Units:** MATH-CONVOLUTION-001, MATH-ORIENTATION-001. **Display:** [Convolution and Turn laboratories](../../08_INTERACTIVE_EXPERIENCES/RESEARCH_LABS.md).

## Two impulse responses

An engineer records an echo as `[1, 2]` and applies a second filter `[3, 4]`. Align shifted copies of the second filter and add: $[3,10,8]$. Coefficient $k$ comes from pairs with indices summing to $k$. That is polynomial multiplication in ascending power order. Horner's rule evaluates $p(x)$ with $d$ multiply-add operations, carrying the value of the processed leading coefficients. Multiplication by enumerating pairs takes $mn$ products, useful for short vectors and sparse polynomials.

To improve dense multiplication, evaluate at enough distinct points, multiply values, then interpolate. At powers of an $N$th root, split into even and odd degrees. Both halves are transforms of size $N/2$, and opposite sample points reuse their values with opposite signs. This gives $O(N\log N)$ field operations and $O(N)$ storage. For the inverse, swap the root with its inverse and multiply by $N^{-1}$. The identity $\sum_{k=0}^{N-1}\omega^{dk}=0$ for $d\not\equiv0\pmod N$ proves inversion by the finite geometric series. With complex roots the Floating-point FFT trades rounding for speed; recovering integer coefficients requires an independent error bound. An NTT uses a finite prime field and exact modular arithmetic. Here $998244353-1=119\cdot 2^{23}$, and 3 is a primitive root. A single residue cannot recover general integer coefficients, while multiple coprime transforms plus CRT can when a coefficient bound fits the combined range.

```{.python #PY-NTT-001}
def convolution_mod(a, b):
    if not a or not b:
        return []
    p, generator = 998244353, 3
    output_size = len(a) + len(b) - 1
    size = 1 << (output_size - 1).bit_length()
    if size > 1 << 23:
        raise ValueError("transform length exceeds field root capacity")

    def transform(data, inverse):
        destination = 0
        for i in range(1, size):
            bit = size >> 1
            while destination & bit:
                destination ^= bit
                bit >>= 1
            destination ^= bit
            if i < destination:
                data[i], data[destination] = data[destination], data[i]
        width = 2
        while width <= size:
            step = pow(generator, (p - 1) // width, p)
            if inverse:
                step = pow(step, -1, p)
            for left in range(0, size, width):
                weight = 1
                for i in range(left, left + width // 2):
                    j = i + width // 2
                    even, odd = data[i], data[j] * weight % p
                    data[i], data[j] = (even + odd) % p, (even - odd) % p
                    weight = weight * step % p
            width *= 2
        if inverse:
            scale = pow(size, -1, p)
            for i in range(size):
                data[i] = data[i] * scale % p

    x = [v % p for v in a] + [0] * (size - len(a))
    y = [v % p for v in b] + [0] * (size - len(b))
    transform(x, False)
    transform(y, False)
    for i in range(size):
        x[i] = x[i] * y[i] % p
    transform(x, True)
    return x[:output_size]
```

Storage uses two padded dense arrays. Padding below $m+n-1$ computes circular convolution and aliases the highest coefficient into the beginning. NumPy 2.2 documents its forward/inverse sign and normalization conventions under `numpy.fft`; the finite field has its own scalar and root constraints. The radix-2 stage pattern also appears in other transforms. Walsh–Hadamard uses $(u+v,u-v)$ to diagonalize XOR convolution. For subset sums, a zeta transform adds the submask missing each bit; subtracting at each stage inverts it by inclusion–exclusion. These operators answer different pair-combination questions.

## The orchard perimeter

Given tree locations, why can a temporary fence skip an inside tree? For points $o,a,b$, the sign of $(a-o)\times(b-o)$ tells whether the path turns counterclockwise. Its absolute value is twice the triangle area. Sorting lexicographically lets a candidate lower hull advance left to right. If the last two edges turn clockwise, their middle point lies above the chord and cannot be a strict lower-hull vertex. Popping it and retesting restores the invariant. The upper chain applies the same argument with reversed input. Keep extreme endpoints on a straight edge. Duplicate removal also prevents zero-length edges from disguising real turns.

```{.python #PY-HULL-001}
def convex_hull(points):
    ordered = sorted(set(points))
    if len(ordered) < 2:
        return ordered

    def chain(sequence):
        hull = []
        for x, y in sequence:
            while len(hull) >= 2:
                (ax, ay), (bx, by) = hull[-2:]
                if (bx - ax) * (y - ay) - (by - ay) * (x - ax) > 0:
                    break
                hull.pop()
            hull.append((x, y))
        return hull

    return chain(ordered)[:-1] + chain(reversed(ordered))[:-1]
```

The function takes hashable integer pairs and returns distinct extreme vertices counterclockwise, without repeating the first. Collinear input returns two endpoints or a singleton. Each point is pushed once and popped at most once per chain. The sort dominates at $O(n\log n)$ comparisons with $O(n)$ auxiliary storage. Graham scan orders by angle and needs a collinear tie rule; Jarvis march repeatedly wraps the boundary in $O(nh)$ orientation tests for $h$ hull vertices. Rotating calipers walks supporting lines on the convex polygon to find antipodal candidates. A closest-pair divide-and-conquer solution maintains sorted-by-$y$ order during merging and uses the packing bound under the current best distance. General sweep algorithms need explicit degeneracy handling when events coincide. Voronoi cells are intersections of distance half-planes; Delaunay adjacency is dual to shared cell edges under ordinary general-position assumptions.

A sign error near collinearity can destroy topology. At coordinates close to $2^{53}$, distinct neighboring integers can round to the same double. Widen integer differences and products under proven bounds, or use a filtered exact predicate. CGAL v6.0's EPICK header exposes a filtered kernel with a double-coordinate base. The API's distinction between exact predicates and inexact constructions matters because deciding a sign and representing a newly constructed point have different error implications. CSES 2189 tests precisely the three sign cases. See [the solved turn problem](../../05_PROBLEM_ENCYCLOPEDIA/RESEARCH_WORKED_PROBLEMS.md). The NTT and hull are executable in this checkpoint; geometry beyond the hull is overview coverage.

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
