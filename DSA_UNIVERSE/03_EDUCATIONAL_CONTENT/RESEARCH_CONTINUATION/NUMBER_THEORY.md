# When do the clocks agree?

**Canonical unit:** MATH-CONGRUENCE-001. **Display:** [shared design and Congruence Lab](../../08_INTERACTIVE_EXPERIENCES/RESEARCH_LABS.md). **Story:** STORY-NIGHT-BUSES-001.

At a transfer station, buses arrive at minute 2 on a six-minute cycle and minute 5 on a nine-minute cycle. Mina marks both strips of time until both pins land on minute 14. A dispatcher changes 5 to 4. Is the right response to wait longer or to redraw the strips?

## From simulation to a preserved quantity

Write the meeting as $a+mk=b+n\ell$. Every attainable difference $mk-n\ell$ is divisible by $g=\gcd(m,n)$. The converse follows from Bézout: Euclid gives $um+vn=g$, so multiplying by $(b-a)/g$ constructs a meeting when the difference is divisible by $g$. In the modified schedule, 2 is indivisible by 3, and waiting never helps.

Why does Euclid preserve the gcd? The pair $(a,b)$ and $(b,a-qb)$ have identical common divisors in both directions. The repeated remainder eventually reaches zero, and tracking each remainder as a linear combination of the original arguments produces Bézout coefficients. For 6 and 9 one pair is $(-1,1)$. Multiply its first coefficient by $(5-2)/3$ to get $k=-1$ modulo $9/3$. Then $2+6(-1)=-4$, whose representative modulo 18 is 14. Any two solutions differ by a multiple of both periods, hence by a multiple of their LCM. This also proves that folding merges handles any finite schedule, provided each merge checks compatibility.

```{.python #PY-CRT-001}
def merge_congruences(a, m, b, n):
    if m <= 0 or n <= 0:
        raise ValueError("periods must be positive")
    r, remainder = m, n
    u, next_u = 1, 0
    while remainder:
        q = r // remainder
        r, remainder = remainder, r - q * remainder
        u, next_u = next_u, u - q * next_u
    delta = b - a
    if delta % r:
        return None
    period = m * (n // r)
    k = (delta // r * u) % (n // r)
    return (a + m * k) % period, period
```

Residues and coefficients live in integer registers conceptually. Python integers grow as needed. In C++ or Java, both the coefficient product and LCM can overflow a fixed-width type. Euclid uses $O(\log\min(m,n))$ division steps under a unit-cost arithmetic model, with constant many integer objects. Bit cost depends on their size and division implementation. The function returns one canonical residue and the positive period, or `None`; it mutates no inputs. Python's `pow(a, -1, m)` computes the inverse for coprime integers under its three-argument contract, and raises `ValueError` for noninvertible inputs. Divide by the gcd before seeking an inverse. Source IDs SRC-PY-POW-313 and SRC-SYMPY-CRT-113 anchor the API and engineering comparison.

## Exponentiation, testing, and factoring

Repeated squaring splits an exponent into bits. Maintain $r a^e\equiv a_0^{e_0}\pmod m$ while multiplying $r$ for a low set bit and squaring $a$ before halving $e$. Initialize $r=1\bmod m$ to cover exponent zero and modulus one. For prime $p$, Fermat gives $a^{p-1}\equiv1\pmod p$ for a unit $a$; for general $m$, Euler uses the size $\varphi(m)$ of the unit group. Multiplication by a unit permutes the group, so multiplying all terms and cancelling proves the identity. A Fermat pass alone is weak: $341=11\cdot31$ passes at base 2 because $2^{10}\equiv1\pmod{341}$.

In Miller–Rabin, write $n-1=2^s d$ with $d$ odd. A prime accepts a base if $a^d$ is 1 or some $a^{2^j d}$ for $0\le j<s$ is $-1$ modulo $n$. Over a field the only square roots of 1 are $\pm1$. A chain reaching 1 through any other predecessor witnesses compositeness. Check small and even inputs before applying the test. Independently uniform bases give at most $4^{-t}$ false acceptance for an odd composite after $t$ trials under the strong liar bound. That bound concerns composite inputs and the choice of bases. Fixed base sets require a proved input bound.

To list primes up to $N$, cross out multiples of each surviving $p$ beginning at $p^2$. A smaller multiple already has a smaller prime factor. A segmented sieve stores only one interval and starts each progression at $\max(p^2,\lceil L/p\rceil p)$, explicitly excluding 0 and 1. A linear sieve records a smallest prime for each composite exactly once by multiplying $i$ only by primes at most its smallest factor. For factoring one large composite, Pollard rho looks for collisions modulo an unknown factor using a pseudorandom-looking polynomial iteration and takes a gcd of differences with $n$. A gcd of $n$ means this run needs a restart. The birthday argument is a heuristic for its iteration cost.

For odd prime moduli, Tonelli–Shanks shrinks the order of a residual element inside the cyclic power-of-two subgroup. Writing $p-1=2^s q$, choose a nonresidue $z$ and initialize $c=z^q$, $t=a^q$, $R=a^{(q+1)/2}$. Maintain $R^2\equiv at$ and update with a power of $c$ so the order of $t$ strictly decreases until $t=1$. Check $a=0$ and the Legendre symbol first; the prime-field step is essential. The Euclid quotient stream also gives the simple continued fraction of a rational. For $14/18=7/9$, repeated division produces $[0;1,3,2]$. The quotients describe successive reciprocal remainders, and truncating them gives the best approximants in the standard convergent sense. Precision, factoring, and primality extensions here require separate canonical treatment and tests.

## Engineering and experiment

In SymPy 1.13.3, inspect `sympy/ntheory/modular.py`, particularly `crt` and `solve_congruence`. The fast path assumes coprime moduli, while result checking can trigger the general path. The classroom function starts with the general two-equation invariant. A library user with many fixed moduli can reuse precomputation. The timestamp strip is a faithful model of single instant departures, but it cannot represent a passenger's willingness to wait several minutes. In the lab, predict whether schedules $(2,6)$ and $(4,9)$ meet before revealing the gcd. Then switch the periods to 6 and 12 and check what happens with a redundant equation. See [the solved scheduling problem](../../05_PROBLEM_ENCYCLOPEDIA/RESEARCH_WORKED_PROBLEMS.md).

[Creative and Implementation Freedom](../../00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom)
