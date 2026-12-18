# Formal Verification in Lean 4 — When the Compiler Becomes the Skeptic

## Opening Mystery

**A sorting routine passes every test you can write — and still might be wrong.** Tests
sample the input space; proofs cover it entirely. Lean 4 is a programming language *and* a
theorem prover in one: the same file can sort your data and prove the result is sorted,
with the proof checked by a small trusted kernel rather than believed from a review
comment [source: `SRC-PAPER-LEAN4-2021`]. The mystery worth asking: *how does a machine
check an argument about all possible inputs — and what exactly is it trusting?*

> **What this unit builds:** the mental model of dependent types, inductive proofs and the
> verification pipeline, plus a small Lean 4 development you can paste into an editor.
> **Maturity: 5/8 · code verification: `reviewed_unexecuted`** — no Lean toolchain exists in
> this build environment, so the Lean snippets are *carefully reviewed, not executed here*.
> We do not promote unexecuted code to `verified_executed`. That distinction is the point.

## Intuition Before Formalism

Ordinary type checking asks: *does this value fit this shape?* (`int` into `string` slot —
no.) Dependent types let the **type itself carry a proposition**: a list of length $n$, a
sorted permutation, a matrix whose dimensions multiply. Writing `Array α n` instead of
`Array α` turns "lengths match" from a runtime check into a compile-time *proof
obligation*. Lean's kernel re-checks every proof term — the trusted computing base is tiny
on purpose: if the kernel says `sorry`-free `theorem`, no tactic, macro or plugin could
have lied (they only *search* for terms; the kernel *verifies* them) [source:
`SRC-PAPER-LEAN4-2021`].

## Rigorous Core

### The pipeline: define → prove → extract

1. **Define inductively.** A sorted list is a proposition over a structure:

```lean
-- Reviewed (not executed in this environment): formalization sketch
inductive Sorted : List Int → Prop
  | nil  : Sorted []
  | single (x : Int) : Sorted [x]
  | cons  (x y : Int) (xs : List Int) (h : x ≤ y) (hs : Sorted (y :: xs)) :
      Sorted (x :: y :: xs)
```

2. **Prove by induction** — the same structural induction as this archive's
   `MATH-INDUCTION-001` topic, now machine-checked:

```lean
theorem length_pos {l : List Int} (hs : Sorted l) : l.length ≥ 0 := by
  cases hs with
  | nil => simp
  | single _ => simp
  | cons _ _ _ _ _ => simp
```

3. **Extract & connect.** Lean 4 compiles to C ("functional but in-place" — the novelty in
   the CADE-28 system description), so verified algorithms can *run*, not just be
   read [source: `SRC-PAPER-LEAN4-2021`].

### What the kernel actually trusts

$$
\text{Trusted base} = \text{kernel (type checker)} + \text{definitions you accept}
$$

Tactics, automation and macros sit **outside** the trust boundary — they emit proof terms
the kernel re-verifies. This is the software-engineering mirror of zero-knowledge
evidence: *check the artifact, not the story of how it was produced.* (Yes — the same
skeptical move as the ZK unit, pointing at a different target.)

### The honest boundary of "verified"

- `theorem` in Lean ⇒ relative to the axioms used (e.g., classical choice) and the
  definitions involved — **not** relative to your requirements being the right ones.
- A verified binary-search correctness theorem says nothing about whether binary search is
  the right structure for your workload — that remains the algorithm-design question this
  encyclopedia keeps asking.
- Our status label here is deliberately `reviewed_unexecuted`: **we ran nothing**. The
  snippets follow the Lean 4 reference manual's syntax as of the cited paper; they have not
  been compiled in this environment. Promoting them to `verified_executed` without a
  `lean` run would violate this package's own rule.

## Complexity (of verification itself)

Induction proofs follow the structure of the definition: verifying an $n$-step inductive
argument is $O(n)$ *at the meta level* — but proof terms are checked once, then trusted
forever (kernel checks are typically microseconds per theorem). The real cost is **human
proof engineering**: automation (deciding procedures, `simp` lemma sets, the tabled
typeclass resolution described in the CADE-28 paper) exists to shrink it.

## Engineering Cases (honest evidence tiers)

- **Lean 4 + mathlib:** a mathematical library exceeding a million lines, cited in the
  FSCD 2024 retrospective as past1.5M lines — the largest machine-checked mathematics
  project in active use (documented-decision tier: community-published figures).
- **CompCert (Coq, adjacent tradition):** a C compiler proved correct and used in
  industry — evidence that end-to-end verification of production-grade systems is
  *possible*, at significant proof cost (documented-decision tier, different proof
  assistant; cited here as tradition context, not a Lean artifact).
- **This archive's status discipline:** `verified_executed` vs `reviewed_unexecuted` is
  applied to *ourselves* first — see the Lean snippets above.

## Problems

1. Prove by induction: appending any list to `[]` yields the original list — write the
   `theorem` and the three cases. Which definition of `List.append` do you need?
2. State "insertion sort produces a sorted list" as a Lean theorem over `Sorted` above.
   Which lemma does the inductive step need? *(Do not claim it verified until a `lean`
   run says so — status honesty is part of the answer.)*
3. Why must the kernel re-check tactic output instead of trusting tactics? Give an
   adversarial example of what a buggy tactic could otherwise "prove".

## Why You Should Care

Verification is the extreme form of the question this encyclopedia asks everywhere: *what
would it take to be certain?* Lean makes the question executable — and the answer humbling:
certainty is cheap for the kernel, expensive for humans, and always relative to the
definitions you chose to believe.

## Creative and Implementation Freedom

Full creative, visual, pedagogical, and technical freedom applies while preserving technical
accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and
the curiosity-first spirit of DSA Universe. **Never stop asking why.**

---

*Sources: `SRC-PAPER-LEAN4-2021` (de Moura & Ullrich, "The Lean 4 Theorem Prover and
Programming Language", CADE-28, LNCS 12699, pp. 625–635, DOI 10.1007/978-3-030-79876-5_37),
`SRC-PAPER-LAMPORT-1994` (Lamport, "The Temporal Logic of Actions", ACM TOPLAS 16(3),
872–923, DOI 10.1145/177492.177726 — specification tradition).*
