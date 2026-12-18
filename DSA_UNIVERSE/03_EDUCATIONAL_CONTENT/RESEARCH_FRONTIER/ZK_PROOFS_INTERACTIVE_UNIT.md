# Zero-Knowledge Proofs — Proving Without Revealing

## Opening Mystery

**You have found a door with a combination lock, and you want me to prove I know the
combination — without telling you the combination.** Every round you name a number, I
transform the lock in a way only someone who knows the combination can undo, and you check
my answer. Watch enough rounds and you are convinced I know the secret — yet at no point did
you learn a single digit of it. How can evidence exist without information? That question,
asked rigorously by Goldwasser, Micali and Rackoff in 1989, founded one of the most
counterintuitive branches of cryptography [source: `SRC-PAPER-GMR-1989`].

> **What this unit builds:** a runnable toy Schnorr identification protocol (discrete
> logarithms) with an honest simulation-vs-reality argument, plus the *why* behind every
> line. **Maturity: 5/8 · code verification: `verified_executed`** (the protocol code is
> executed by the V11 test suite; the toy parameters are for learning, never for security).

## Intuition Before Formalism

A classical proof is a *transcript that convinces*. A zero-knowledge (ZK) proof is a
*conversation* that convinces — and whose transcript a simulator could have faked without
knowing the secret. That equivalence — **real transcripts ≈ simulated transcripts** — is the
heart of the definition [source: `SRC-PAPER-GMR-1989`].

Three properties, and the order they interact in:

1. **Completeness** — an honest prover convinces an honest verifier.
2. **Soundness** — a prover *without* the secret convinces the verifier with probability at
   most $2^{-t}$ after $t$ rounds (cheating does not compound in the prover's favor).
3. **Zero-knowledge** — a *simulator* can produce transcripts statistically indistinguishable
   from real ones, so the verifier "learned nothing you could not have faked yourself".

## Rigorous Core

### The Schnorr identification protocol (1989)

Work in a prime order $q$ subgroup of $\mathbb{Z}_p^*$ with generator $g$ [source:
`SRC-PAPER-SCHNORR-1989`]. The prover's secret is $x$, public key $y = g^x \bmod p$.

**One round:**

$$
\begin{aligned}
&\textbf{Prover: } && r \xleftarrow{\$} \mathbb{Z}_q,\quad u = g^r \bmod p && \text{(commitment)}\\
&\textbf{Verifier: } && e \xleftarrow{\$} \mathbb{Z}_q && \text{(challenge)}\\
&\textbf{Prover: } && s = r + e\cdot x \bmod q && \text{(response)}\\
&\textbf{Verifier: } && \text{accept iff } g^s \equiv u \cdot y^e \pmod p
\end{aligned}
$$

**Why it works (one line of algebra):** $g^s = g^{r+ex} = g^r \cdot (g^x)^e = u \cdot y^e$.

**Why a cheater loses:** without $x$, the prover must answer a challenge $e$ *after*
committing to $u$. For each $e$ the response $s$ would need is $r + ex$ for some unknown
$x$; a cheater can satisfy one predetermined $e$ (choose $s$ first, set $u = g^s y^{-e}$),
but for a *uniformly random* $e$ the best strategy succeeds with probability
$\frac{1}{q} + \varepsilon$ per round — after $t$ rounds, $\approx 2^{-t}$ with
$q \ge 2^{140}$-class parameters (the security sizing in Schnorr's paper; our toy uses tiny
parameters purely to make the algebra visible).

**Why it is zero-knowledge (the simulation argument):** a simulator picks $s, e$ first and
sets $u = g^s \cdot y^{-e}$. The resulting transcript $(u, e, s)$ is *uniformly distributed*
exactly like a real one — so anything a verifier learned from a real transcript, they could
have computed themselves. This is the "fake it convincingly" intuition made measurable.

### From identification to signatures (Fiat–Shamir)

Make the verifier's challenge a hash: $e = H(g, y, u)$. The interactive protocol collapses
into a **non-interactive signature** $(s, e)$ — the Schnorr signature family. Random
nonces are non-negotiable: reusing $r$ across two signatures leaks $x$ by subtraction
(a real, documented failure class — see the warnings in the canonical cryptography unit).

## Implementation (executed by the V11 suite)

```python
# 12_QUALITY_AND_VERIFICATION/code_verification/v11_long_tail/schnorr_zk.py
import hashlib, random

def prove(secret_x, p, q, g, rng):
    r = rng.randrange(q)
    u = pow(g, r, p)
    return r, u

def challenge(p, q, g, y, u, rng):
    return rng.randrange(q)

def respond(r, e, x, q):
    return (r + e * x) % q

def verify(p, g, y, u, e, s):
    return pow(g, s, p) == (u * pow(y, e, p)) % p
```

Tested invariants: honest rounds accept; tampered $s$ or $e$ reject; a cheater who commits
$u$ before seeing $e$ wins only on the challenge it pre-solved.

## Complexity

Per round: **two modular exponentiations** for the prover ($g^r$, $y^e$), two for the
verifier ($g^s$, $y^e$) — $O(\log p \cdot \log q)$-class multiplications, independent of the
statement's size. Communication: **one group element + one scalar** per round (~44 bytes at
classic sizes). Zero-knowledge is bought with *rounds*, not with asymptotic time.

## Engineering Case (honest evidence tiers)

- **Production today:** zk-SNARK/STARK systems (Zcash, modern L2 rollups) carry this idea to
  *non-interactive, succinct* proofs — each generation trades trusted setup, proof size and
  prover time differently; those trade-offs are open engineering, not settled theory.
- **The canonical cryptography unit** in this archive documents the production warning this
  chapter inherits: **never hand-roll cryptography** — the toy here is a microscope, not a
  vault. Production systems use audited libraries with constant-time, side-channel-aware
  code.
- **Verification status of this chapter's code:** `verified_executed` for the toy protocol
  (V11 suite); no claim is made about any production proving system.

## Problems

1. **PROB-V11-K01 — Transcript verifier.** Given a transcript $(p, q, g, y, u, e, s)$,
   decide accept/reject and explain, in one sentence each, why each field is needed.
   *(Registry: `PROB-V11-K01`, solution in the V11 suite.)*
2. Show that a simulator which *first* picks $e, s$ then sets $u = g^s y^{-e}$ produces a
   transcript distributed identically to a real round. Where does the argument break if $e$
   is chosen adversarially instead of uniformly?
3. Why does reusing $r$ on two different challenges $e_1 \ne e_2$ reveal $x$? Write the
   subtraction and solve for $x$.

## Why You Should Care

Zero-knowledge is *evidence engineering*: it separates **being right** from **showing your
work** — a design pattern that shows up in authentication, blockchains, machine-learning
audit ("prove your model saw this dataset without revealing it") and in the daily question
of this encyclopedia: *what does this proof actually contain?*

## Creative and Implementation Freedom

Full creative, visual, pedagogical, and technical freedom applies while preserving technical
accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and
the curiosity-first spirit of DSA Universe. **Never stop asking why.**

---

*Sources: `SRC-PAPER-GMR-1989` (Goldwasser–Micali–Rackoff, SIAM J. Comput. 18(1), 1989,
DOI 10.1137/0218012 · open PDF), `SRC-PAPER-SCHNORR-1989` (Schnorr, CRYPTO'89 LNCS 435,
DOI 10.1007/0-387-34805-0_22), `SRC-PAPER-GMW-1986` (Goldreich–Micali–Wigderson, FOCS 1986).*
