"""Cox–Ross–Rubinstein binomial option pricer + Black–Scholes closed form.

Educational numerical code (NOT financial advice). Executed by
test_v11_long_tail.py: convergence to Black–Scholes, no-arbitrage bounds,
volatility monotonicity (verified_executed).
"""

from __future__ import annotations

import math
from typing import List


def norm_cdf(x: float) -> float:
    """Standard normal CDF via math.erf (no SciPy dependency)."""
    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))


def black_scholes_call(S: float, K: float, T: float, r: float, sigma: float) -> float:
    """Closed-form European call price (Black–Scholes 1973)."""
    if T <= 0:
        return max(S - K, 0.0)
    if sigma <= 0:
        return max(S - K * math.exp(-r * T), 0.0)
    d1 = (math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * math.sqrt(T))
    d2 = d1 - sigma * math.sqrt(T)
    return S * norm_cdf(d1) - K * math.exp(-r * T) * norm_cdf(d2)


def crr_call(S: float, K: float, T: float, r: float, sigma: float, n: int) -> float:
    """Cox–Ross–Rubinstein binomial tree, European call, n steps.

    u = exp(sigma*sqrt(dt)), d = 1/u (recombining), p = (exp(r*dt)-d)/(u-d).
    Rolling layer arrays: O(n) memory, O(n^2) time.
    """
    dt = T / n
    u = math.exp(sigma * math.sqrt(dt))
    d = 1.0 / u
    disc = math.exp(-r * dt)
    p = (math.exp(r * dt) - d) / (u - d)
    if not (0.0 < p < 1.0):
        # degenerate parameters (sigma too small for r) — still computable
        p = min(max(p, 0.0), 1.0)

    # terminal payoffs
    vals: List[float] = [max(S * (u ** j) * (d ** (n - j)) - K, 0.0) for j in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(i + 1):
            vals[j] = disc * (p * vals[j + 1] + (1.0 - p) * vals[j])
    return vals[0]
