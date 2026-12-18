"""Toy Schnorr identification protocol (educational parameters ONLY).

Security note: tiny parameters make the algebra visible; they provide ZERO
security. Production systems use audited libraries — see the canonical
cryptography unit. Executed by test_v11_long_tail.py (verified_executed).
"""

import random


def keygen(p: int, q: int, g: int, seed: int) -> tuple[int, int]:
    """Derive (secret x, public y = g^x mod p) deterministically from seed."""
    rng = random.Random(seed)
    x = rng.randrange(1, q)
    y = pow(g, x, p)
    return x, y


def prove(x: int, p: int, q: int, g: int, rng: random.Random) -> tuple[int, int]:
    """Commitment round: pick nonce r, publish u = g^r mod p."""
    r = rng.randrange(1, q)
    u = pow(g, r, p)
    return r, u


def respond(r: int, e: int, x: int, q: int) -> int:
    """Response: s = r + e*x mod q."""
    return (r + e * x) % q


def verify(y: int, u: int, e: int, s: int, p: int, q: int, g: int) -> bool:
    """Verifier check: g^s == u * y^e (mod p), with well-formed ranges."""
    if not (0 <= e < q and 0 <= s < q):
        return False
    return pow(g, s, p) == (u * pow(y, e, p)) % p


def simulate(y: int, e: int, s: int, p: int, g: int) -> int:
    """Zero-knowledge simulator: given (e, s) fabricate a valid-looking u.

    Transcript (u, e, s) is distributed exactly like a real round — the core
    of the zero-knowledge argument.
    """
    return (pow(g, s, p) * pow(y, -e, p)) % p


def run_honest_round(x: int, y: int, p: int, q: int, g: int, seed: int = 7) -> bool:
    """One complete honest round; returns True iff the verifier accepts."""
    rng = random.Random(seed)
    r, u = prove(x, p, q, g, rng)
    e = rng.randrange(q)
    s = respond(r, e, x, q)
    return verify(y, u, e, s, p, q, g)


# Small safe parameters for the unit tests (NOT secure — see module docstring):
# verified safe prime: q = 10061 prime, p = 2q+1 = 20123 prime, g = 3 generates
# the order-q subgroup (3^q mod p = 1, 3^2 mod p != 1).
TOY_P = 20123
TOY_Q = 10061
TOY_G = 3
