# Computational Finance — Binomial Trees & the Black–Scholes Shadow

## Opening Mystery

**What is a three-month call option on a stock worth today?** You cannot back out the
answer from the stock's price alone — you must reason about *every path the price could
take* and price them so that no free lunch exists. In1973 Black and Scholes derived a
closed-form formula from a no-arbitrage argument [source: `SRC-PAPER-BLACK-SCHOLES-1973`];
in 1979 Cox, Ross and Rubinstein showed the same value falls out of a **coin-flip tree**
you can compute by hand [source: `SRC-PAPER-CRR-1979`]. The tree is the algorithm; the
formula is its shadow. This unit walks the algorithm and *watches the shadow appear*.

> **What this unit builds:** a Cox–Ross–Rubinstein (CRR) binomial pricer that converges to
> the Black–Scholes closed form as steps grow, with no-arbitrage bounds checked at every
> step. **Maturity: 5/8 · code verification: `verified_executed` · educational purpose only:
> this is numerical analysis, not financial advice.**

## Intuition Before Formalism

One period: the stock is $S$ now, and after $\Delta t$ it is either $uS$ (up) or $dS$
(down). If the option is worth $C_u$ up and $C_d$ down, **can we hold $\Delta$ shares plus
$b$ in cash so the portfolio matches the option in both worlds?** Two states, two unknowns
— solvable:

$$
\Delta = \frac{C_u - C_d}{S(u - d)}, \qquad b = \frac{u C_d - d C_u}{r - d}
$$

Whatever the option costs, this replicating portfolio must cost the same — otherwise buy
one, sell the other, pocket the difference with **zero risk**. That is the entire idea of
Black–Scholes; everything else is calculus.

## Rigorous Core

### The CRR binomial algorithm (1979)

Parameters: $u = e^{\sigma\sqrt{\Delta t}}$, $d = 1/u$, risk-neutral probability

$$
p = \frac{e^{r\Delta t} - d}{u - d}
$$

**Backward induction** (European call, strike $K$, $n$ steps):

$$
C^{(n)}_j = \max\!\big(S u^j d^{\,n-j} - K,\ 0\big), \qquad
C^{(i)}_j = e^{-r\Delta t}\big(p\, C^{(i+1)}_{j+1} + (1-p)\, C^{(i+1)}_{j}\big)
$$

- **Why $p$ makes it arbitrage-free:** under $p$ the stock's expected growth per step is
  $p\,uS + (1-p)\,dS = S e^{r\Delta t}$ — the stock grows exactly at the risk-free rate.
  Any price ≠ discounted expectation of the option leaves a free lunch.
- **Why $1/u$ for $d$:** the recombining tree ($ud = 1$) keeps node counts at $i+1$ per
  layer instead of $2^i$ — the difference between $O(n^2)$ and $O(2^n)$ states. *This is a
  dynamic-programming table in disguise*: layers are time, cells are positions.
- **Convergence:** as $n \to \infty$ with $\Delta t = T/n$, the binomial distribution of
  $\log S_T$ converges to the log-normal of Black–Scholes, and

$$
C^{\text{CRR}}(n) \;\xrightarrow{\ n \to \infty\ }\;
C^{\text{BS}} = S\,N(d_1) - K e^{-rT} N(d_2)
$$

  with $N$ the standard normal CDF — implemented via `math.erf`, no SciPy needed.

### The closed form (Black–Scholes 1973, for a European call)

$$
d_1 = \frac{\ln(S/K) + (r + \sigma^2/2)T}{\sigma\sqrt{T}}, \qquad
d_2 = d_1 - \sigma\sqrt{T}
$$

**Invariants the tests enforce (and you should be able to prove):**

1. **No-arbitrage bounds:** $\max(S - K e^{-rT}, 0) \le C \le S$ — violating either is a
   money printer (test: `test_crr_respects_no_arbitrage_bounds`).
2. **Monotonicity in $\sigma$:** more volatility, more option value (test: strictly
   increasing prices across $\sigma$ runs).
3. **Convergence:** $|C^{\text{CRR}}(n) - C^{\text{BS}}|$ shrinks as $n$ grows — assert
   error at $n{=}512$ is far below error at $n{=}8$ (test: `test_crr_converges_to_black_scholes`).

## Complexity

Building and pricing an $n$-step tree: $O(n^2)$ time (each of the $\sim n^2/2$ nodes is
touched once), $O(n)$ memory if you roll the layer arrays (the textbook DP space
optimization), $O(n^2)$ if you keep the whole table. Richardson extrapolation or
Crank–Nicolson-style schemes cut steps further — the accuracy-vs-work dial never stops
being an algorithm design question.

## Engineering Cases (honest evidence tiers)

- **Exchanges and risk systems** still run lattice and finite-difference pricers as
  benchmarks and for American-style exercise (early exercise has **no closed form** — the
  tree's backward induction handles it natively; that is its surviving advantage).
- **Honest tier note:** this chapter claims `verified_executed` for *its own numerical
  code* (convergence and bounds asserted in the V11 suite). It makes **no** claim about any
  firm's production models, and nothing here is financial advice — the assumptions
  (constant $\sigma$, no jumps, frictionless trading) are known to be false in reality;
  they are *useful* approximations, which is a different thing.

## Problems

1. **PROB-V11-K03 — Convergence certificate.** Compute $C^{\text{CRR}}(n)$ for
   $n \in \{4, 16, 64, 256, 1024\}$ on fixed inputs and produce a log-error table against
   $C^{\text{BS}}$. Does the error fall like $O(1/n)$? Measure, don't assume. *(Registry:
   `PROB-V11-K03`.)*
2. Price a put via put–call parity $P = C - S + Ke^{-rT}$ and verify it equals direct
   backward induction on the same tree. Which assumption would break this equality?
3. Why does the American put price **exceed** the European put? Where in the backward
   induction does early exercise enter, and why is there no closed form for it?

## Why You Should Care

This is dynamic programming wearing a suit: a recombining table, a backward pass, a
space-optimized rolling layer — the same skeleton as the DPTable lab. It is also a master
class in *assumption accounting*: the formula is exact only inside its model, and everyone
in the field must track which assumption they just broke.

## Creative and Implementation Freedom

Full creative, visual, pedagogical, and technical freedom applies while preserving technical
accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and
the curiosity-first spirit of DSA Universe. **Never stop asking why.** *Educational content
only — not financial advice.*

---

*Sources: `SRC-PAPER-BLACK-SCHOLES-1973` (Black & Scholes, J. Political Economy 81(3),
637–654, DOI 10.1086/260062), `SRC-PAPER-CRR-1979` (Cox, Ross & Rubinstein, J. Financial
Economics 7(3), 229–263, DOI 10.1016/0304-405X(79)90015-1).*
