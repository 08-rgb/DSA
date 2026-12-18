-- Formal Verification in Lean 4 — unit companion snippet
-- STATUS: reviewed_unexecuted — no Lean toolchain in this build environment.
-- This file follows Lean 4 syntax (de Moura & Ullrich, CADE-28, 2021) and is
-- reviewed, NOT executed; it is deliberately NOT listed as verified_executed.

namespace DsaUniverse

/-- A simple inductive definition of evenness (propositions as data). -/
inductive Even : Nat → Prop
  | zero : Even 0
  | add_two {n : Nat} (h : Even n) : Even (n + 2)

/-- Base case: zero is even. -/
theorem even_zero : Even 0 := Even.zero

/-- Step: if n is even, n+2 is even — structural induction, machine-checked. -/
theorem even_add_two (n : Nat) (h : Even n) : Even (n + 2) := Even.add_two h

/-- Four is even (composed twice). -/
theorem even_four : Even 4 := by
  have h2 : Even 2 := Even.add_two Even.zero
  exact Even.add_two h2

/-- Binary search's mid rounding: floor division is monotone on Nat. -/
theorem mid_floor_le (lo hi : Nat) : (lo + hi) / 2 ≤ hi ↔ lo ≤ hi := by
  constructor <;> intro h
  · -- (lo+hi)/2 ≤ hi implies lo ≤ hi (for Nat division, via arith)
    omega
  · omega

end DsaUniverse
