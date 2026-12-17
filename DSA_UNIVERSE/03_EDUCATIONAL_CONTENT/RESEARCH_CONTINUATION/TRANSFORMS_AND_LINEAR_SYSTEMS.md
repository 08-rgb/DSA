# When connecting pairs becomes multiplying spectra

A sound engineer wants to predict how two echoes combine. If the first impulse response is $[1,2]$ and the second is $[4,3]$, every pair contributes to an output delay equal to the sum of its indices, giving $[4,11,6]$. Quadratic convolution makes this explicit and remains the simplest exact oracle for short integer lists.

## Complex FFT and the wraparound trap

Let $\omega=e^{-2\pi i/n}$. The forward DFT evaluates $X_k=\sum_j x_j\omega^{jk}$. At an even size, split the terms by parity. Then $X_k=E_k+\omega^k O_k$ and $X_{k+n/2}=E_k-\omega^k O_k$ because the even powers repeat and the odd powers change sign. Products of spectra correspond to cyclic convolution because $\omega^{(j+l)k}$ only distinguishes $j+l$ modulo $n$. Padding to at least $|a|+|b|-1$ prevents aliases. With length two the example wraps the final 6 into the first slot and gives $[10,11]$.

The inverse conjugates the exponent and divides by $n$. Indeed, summing $\omega^{k(j-l)}$ over all frequencies gives $n$ if $j=l\pmod n$ and zero otherwise by the geometric sum. The opposite-sign and normalization convention matches NumPy's default forward and inverse convention. [The NTT chapter](POLYNOMIALS_AND_GEOMETRY.md) moves this algebra into a finite field for exact modular arithmetic.

```{.python #PY-RADIX2-FFT-001}
from cmath import exp
from math import pi

def fft_radix2(values, inverse=False):
    size = len(values)
    if size == 0 or size & (size - 1):
        raise ValueError("length must be a positive power of two")
    output = list(map(complex, values))
    j = 0
    for i in range(1, size):
        bit = size >> 1
        while j & bit:
            j ^= bit
            bit >>= 1
        j ^= bit
        if i < j:
            output[i], output[j] = output[j], output[i]
    width = 2
    sign = 1 if inverse else -1
    while width <= size:
        half = width // 2
        for offset in range(half):
            weight = exp(sign * 2j * pi * offset / width)
            for i in range(offset, size, width):
                a = output[i]
                b = output[i + half] * weight
                output[i], output[i + half] = a + b, a - b
        width *= 2
    return [value / size for value in output] if inverse else output
```

Bit reversal puts singleton transforms in the order required by contiguous iterative butterflies. After each iteration every block of the current width contains the DFT of the corresponding decimated inputs. The parity equations inductively merge two smaller blocks. The implementation takes $O(n\log n)$ complex operations and $O(n)$ memory, leaves input unchanged, and accepts finite numeric sequences. Results are floating-point approximations even for integer inputs. This offset-major loop reuses roots but traverses memory with stride `width`. Cached roots, cache-friendly block loops and mixed-radix methods change engineering tradeoffs.

## When the index operator is OR

For values on subsets, define $F(S)=\sum_{T\subseteq S}f(T)$. To build it, visit each bit and add the entry with that bit cleared into entries with that bit set. After the first $b$ passes, only deletions among the first $b$ bits have been summed. One more pass partitions allowed submasks by the presence of the new bit. To invert, subtract at each pass, which is the inverse of the operation on each disjoint pair. The passes commute since they operate on separate binary dimensions. This is a Möbius transform on the Boolean lattice, with inverse coefficients $(-1)^{|S\setminus T|}$. For OR convolution, zeta turns the condition $A\cup B\subseteq S$ into $A\subseteq S$ and $B\subseteq S$, factoring the summation. XOR needs the different butterfly $(a,b)\mapsto(a+b,a-b)$, whose square is twice the identity.

```{.python #PY-SUBSET-ZETA-001}
def subset_zeta(values, inverse=False):
    size = len(values)
    if size == 0 or size & (size - 1):
        raise ValueError("length must be a positive power of two")
    result = list(values)
    bit = 1
    while bit < size:
        for mask in range(size):
            if mask & bit:
                if inverse:
                    result[mask] -= result[mask ^ bit]
                else:
                    result[mask] += result[mask ^ bit]
        bit <<= 1
    return result
```

With $n$ bits the cost is $O(n2^n)$ addition/subtraction operations, compared with $\sum_S2^{|S|}=3^n$ for direct subset enumeration, and $O(2^n)$ copied storage. Both transforms accept length 1. The zeta function expects numeric additive values. For bit-indexed package records, OR models combining independent capabilities. Replacing the direction of the update computes a different, superset-based result.

## A room full of sparse equations

A water network's pressure model produces a large sparse linear system. The simplest reliable baseline on a small symmetric positive definite matrix is a factorization. Sparse fill can make the stored factors more expensive than the input. Conjugate gradient instead needs a matrix-vector product: at step $k$, approximate $Ax=b$ over $x_0+\mathcal K_k(A,r_0)$, where $\mathcal K$ spans powers of $A$ applied to the initial residual. The approximation minimizes the quadratic $\tfrac12x^TAx-b^Tx$ over that subspace. Choose mutually $A$-conjugate directions, so line minimizations do not undo each other in exact arithmetic. Starting with $p=r=b-Ax$, choose $\alpha=r^Tr/(p^TAp)$ and update $x\gets x+\alpha p$, $r\gets r-\alpha Ap$. The next direction is $r_{new}+\frac{r_{new}^Tr_{new}}{r^Tr}p$. The orthogonality and conjugacy relations complete the induction under SPD and exact arithmetic.

Here is a hand-check. With diagonal entries $(2,5)$ and $b=(2,5)$, start at zero. The first step uses $\alpha=29/133$, which is neither $1/2$ nor $1/5$. The second step has access to both independent eigen-directions and reaches $(1,1)$ in exact arithmetic. In floating point, evaluate the true residual periodically. A small residual need not imply a small error for an ill-conditioned matrix. Throwing an indefinite matrix at CG can produce a zero or negative denominator. Preconditioning changes convergence by changing the effective spectrum. Sparse CSR multiplication takes $O(\operatorname{nnz})$ per step, plus vector operations and storage, while dense LU costs $O(n^3)$ factorization and $O(n^2)$ storage in the ordinary algorithm. For least squares QR avoids squaring the condition number as normal equations do. For rank deficiency, an SVD and a meaningful singular value threshold make the discarded directions explicit.

See the [lab contracts](../../08_INTERACTIVE_EXPERIENCES/V6_LAB_CONTRACTS.md) and [release evidence](../../06_ENGINEERING_ENCYCLOPEDIA/CASE_STUDIES/V6_CONTINUATION_EVIDENCE.md). Compare a direct DFT with butterfly stages before predicting where numerical error first appears.

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
