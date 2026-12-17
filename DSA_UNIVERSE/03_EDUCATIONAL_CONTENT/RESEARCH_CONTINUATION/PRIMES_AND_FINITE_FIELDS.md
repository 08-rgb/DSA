# Primes in a window and square roots on a clock

A radio observatory labels readings with integers near a trillion. An audit asks for prime labels in a short interval, then asks whether a single suspicious label is prime. A full table answers both questions eventually. The interval and single-label workloads call for different representations.

## Listing versus testing

A trial division oracle tries candidate divisors through $\lfloor\sqrt n\rfloor$. Each composite has a factor below that bound. For interval $[L,R]$ a direct loop repeats work, particularly on primes. A segmented sieve instead generates base primes up to $\sqrt R$ and marks each interval multiple starting at $\max(p^2,\lceil L/p\rceil p)$. The first part prevents removing $p$ itself and skips earlier multiples with smaller factors. The second prevents writes outside the segment. Every mark is a composite, and the least prime factor of every composite marks it. Skip 0 and 1 even when the interval begins there.

The linear sieve keeps one smallest-prime-factor entry per integer. At source $i$, it emits $ip$ only for primes $p\le\operatorname{spf}(i)$. Then $p$ is exactly the smallest factor of $ip$. Every composite $n$ arises from the unique source $n/\operatorname{spf}(n)$, so the inner loop's successful writes total $O(n)$. Breaking also on $ip>n$ costs at most one failed iteration per $i$. The table is useful for many factorization queries. It costs $O(n)$ integer words, unlike a flag-only sieve, and a vectorized or segmented flag sieve can be faster despite a weaker arithmetic-operation count.

```{.python #PY-LINEAR-SIEVE-001}
def smallest_prime_factors(limit):
    if limit < 0:
        raise ValueError("limit must be nonnegative")
    factors = [0] * (limit + 1)
    primes = []
    for number in range(2, limit + 1):
        if factors[number] == 0:
            factors[number] = number
            primes.append(number)
        for prime in primes:
            if prime > factors[number] or prime * number > limit:
                break
            factors[prime * number] = prime
    return factors
```

```{.python #PY-SEGMENTED-SIEVE-001}
from math import isqrt

def primes_in_window(lo, hi):
    if not 0 <= lo <= hi:
        raise ValueError("expected 0 <= lo <= hi")
    base_limit = isqrt(hi)
    factors = smallest_prime_factors(base_limit)
    marked = bytearray(hi - lo + 1)
    for prime in range(2, base_limit + 1):
        if factors[prime] != prime:
            continue
        first = max(prime * prime, ((lo + prime - 1) // prime) * prime)
        for number in range(first, hi + 1, prime):
            marked[number - lo] = 1
    return [number for number in range(max(2, lo), hi + 1)
            if not marked[number - lo]]
```

Both functions expect integer arguments and return new lists. The segmented version uses $O(\sqrt R+W)$ auxiliary space for width $W$, and $O(\sqrt R + W\log\log R)$ marking/traversal time for asymptotically large $R$, since each prime contributes at most $W/p+1$ visits. The implementation rebuilds the base table on each call. A stream of adjacent windows can reuse it. At $R=10^{12}$ the base table still has about one million entries. Put a memory limit on user-exposed choices. Compare a contiguous `bytearray` with the references in a Python integer list before drawing a bytes-per-number conclusion.

## A compositeness witness

With $n$ odd, write $n-1=d2^s$ with $d$ odd. If $n$ is prime and a base $a$ is nonzero modulo $n$, then $a^{n-1}=1$. In a prime field the roots of $x^2-1=(x-1)(x+1)$ are $\pm1$. A chain beginning at $a^d$ and ending at 1 either begins at 1 or first reaches 1 after visiting $-1$. Otherwise $a$ witnesses compositeness. One base can miss composites, including 2047 for base 2. The reference below uses the published seven-base bound for unsigned 64-bit integers. The chain argument explains witness correctness. The stronger bound that those specific bases suffice is an external result, not implied by the chain proof.

```{.python #PY-MILLER-RABIN-U64-001}
def is_prime_u64(n):
    if not 0 <= n < 1 << 64:
        raise ValueError("expected an unsigned 64-bit integer")
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2
        s += 1
    for base in (2, 325, 9375, 28178, 450775, 9780504, 1795265022):
        a = base % n
        if a == 0:
            continue
        value = pow(a, d, n)
        if value in (1, n - 1):
            continue
        for _ in range(s - 1):
            value = value * value % n
            if value == n - 1:
                break
        else:
            return False
    return True
```

For each base, repeated squaring takes $O(\log n)$ modular multiplications, with a nonconstant bit cost as operand size grows. Python power and multiplication avoid fixed-width overflow. A C port needs a safe modular multiply even if the input fits 64 bits. Return values concern primality within the stated interval. On unbounded inputs using independent uniform witnesses, the standard per-round upper bound for an odd composite to pass is $1/4$, under its sampling hypotheses.

## Why square roots have two signs

Modulo 41, both 13 and 28 square to 5. A search over residues takes $O(p)$ trials. Euler's criterion first checks whether a nonzero $a$ is a square with $a^{(p-1)/2}=1$, for odd prime $p$. Splitting $p-1=q2^s$ reduces the remaining work to a power-of-two-order subgroup. Take a nonresidue $z$ and set $c=z^q$, $t=a^q$, $r=a^{(q+1)/2}$. Then $r^2\equiv at$ and $c$ has order $2^s$. When $t\ne1$, find the least $i$ for which $t^{2^i}=1$. Squaring $b=c^{2^{m-i-1}}$ yields an element of order $2^i$. Both $t^{2^{i-1}}$ and $(b^2)^{2^{i-1}}$ equal $-1$, so updating $t\leftarrow tb^2$ strictly reduces its order. Updating $r\leftarrow rb$ keeps the invariant. Updating $c\leftarrow b^2$ gives the new reference order $2^i$. When $t=1$ the invariant proves the root.

```{.python #PY-TONELLI-SHANKS-001}
def sqrt_mod_prime(a, p):
    if p < 3 or p % 2 == 0 or not is_prime_u64(p):
        raise ValueError("expected an odd prime below 2**64")
    a %= p
    if a == 0:
        return 0
    if pow(a, (p - 1) // 2, p) != 1:
        return None
    q, m = p - 1, 0
    while q % 2 == 0:
        q //= 2
        m += 1
    z = 2
    while pow(z, (p - 1) // 2, p) != p - 1:
        z += 1
    c, t, r = pow(z, q, p), pow(a, q, p), pow(a, (q + 1) // 2, p)
    while t != 1:
        i, value = 0, t
        while value != 1:
            i += 1
            value = value * value % p
        b = pow(c, 1 << (m - i - 1), p)
        c = b * b % p
        r, t, m = r * b % p, t * c % p, i
    return min(r, p - r)
```

The reduced residue is canonicalized to the smaller root. On nonsquares the function returns `None`. With a nonresidue supplied, the correction loop costs $O(s^2)$ modular multiplications on this implementation, plus exponentiations. The deterministic search can dominate and no constant-time or cryptographic suitability is claimed. A uniformly sampled field element other than zero is a nonresidue with probability one half. For $p\equiv3\pmod4$, the exponent $(p+1)/4$ directly produces a root for residues.

## Exercises, engineering and presentation

Try the windows $[0,1]$, $[2,2]$, and $[47,53]$. Before revealing each mark, predict which prime can make the first write and why starting from $\lceil L/p\rceil p$ can mark 2. For modular roots compare predicted chain orders with trace values. The advanced library Sage distinguishes prime-field cases and fallback branches, and its modular-integer implementation includes a dedicated square-root routine. See the source inspection in [the release evidence](../../06_ENGINEERING_ENCYCLOPEDIA/CASE_STUDIES/V6_CONTINUATION_EVIDENCE.md), the [three V6 worked problems](../../05_PROBLEM_ENCYCLOPEDIA/V6_WORKED_PROBLEMS.md), and [lab contracts](../../08_INTERACTIVE_EXPERIENCES/V6_LAB_CONTRACTS.md). Broader number-theory context lives in [the Euclid and CRT chapter](NUMBER_THEORY.md).

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
