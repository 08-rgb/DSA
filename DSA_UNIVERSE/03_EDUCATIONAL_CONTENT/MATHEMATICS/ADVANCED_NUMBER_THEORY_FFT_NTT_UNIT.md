# Advanced Number Theory, Fast Fourier Transform (FFT), and Number-Theoretic Transform (NTT)

**Canonical ID:** `MATH-NT-FFT-NTT-001` | **Internal Milestone:** V7 (Phase G) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)  
**Primary Source:** J. W. Cooley & J. W. Tukey (1965), *"An Algorithm for the Machine Calculation of Complex Fourier Series,"* *Mathematics of Computation* 19:297–301 (`https://www.cs.jhu.edu/~misha/ReadingSeminar/Papers/Cooley65.pdf`).

## 1. The Intellectual Mystery: Multiplying Two 100,000-Digit Integers in Milliseconds
Schoolbook multiplication of two $n$-digit numbers (or degree-$n$ polynomials) multiplies every digit pair in $\Theta(n^2)$ time—$10^{10}$ operations for $n = 10^5$. Can we beat $O(n^2)$? Karatsuba (1960) broke the barrier to $O(n^{1.585})$ using 3 recursive multiplications instead of 4. Yet by switching from **coefficient representation** to **point-value representation** at carefully chosen roots of unity, **FFT** multiplies polynomials in **$O(n \log n)$**!

## 2. Number Theory Toolkit Behind Cryptography & Exact Transforms
- **Extended Euclidean Algorithm (`egcd(a, b)`):** Computes $g = \gcd(a, b)$ and Bézout integers $(x, y)$ such that $ax + by = g$ in $O(\log \min(a,b))$. When $g = 1$, $x \bmod b$ is the exact **modular multiplicative inverse** $a^{-1} \bmod b$.
- **Chinese Remainder Theorem (CRT):** For pairwise coprime moduli $m_1, \dots, m_k$, the system $x \equiv r_i \pmod{m_i}$ has a **unique solution modulo $M = \prod m_i$**—used to accelerate RSA decryption by $4\times$ and reconstruct exact huge integers from multiple NTT primes.
- **Euler's Totient $\varphi(n)$ & Binary Exponentiation:** $a^e \bmod m$ runs in $O(\log e)$ squarings; by Euler's theorem, $a^{\varphi(m)} \equiv 1 \pmod m$ whenever $\gcd(a,m)=1$.

## 3. Cooley–Tukey Radix-2 FFT ($O(n \log n)$)
Split $P(x) = P_{\text{even}}(x^2) + x \cdot P_{\text{odd}}(x^2)$. Evaluating at the $n$-th complex roots of unity $\omega_n^k = e^{2\pi i k / n}$ pairs opposite points $\omega_n^{k + n/2} = -\omega_n^k$, so their squares collapse to the **exact same $n/2$ roots of unity**!
- **Butterfly Operation:** $y_k = u_k + \omega_n^k v_k$ and $y_{k+n/2} = u_k - \omega_n^k v_k$.
- **Iterative In-Place Bit-Reversal:** Reordering inputs by bit-reversed indices eliminates recursion completely and runs strictly in-place (Cooley & Tukey, 1965).

## 4. Number-Theoretic Transform (NTT) — Exact Integer Convolution With Zero Floating-Point Drift
Floating-point FFT accumulates rounding errors ($\sim 10^{-12}$) when coefficients exceed $10^{15}$ or exact modular arithmetic is required. **NTT** replaces complex roots $e^{2\pi i / n}$ with a **primitive root modulo an NTT-friendly prime** $P = c \cdot 2^k + 1$ (famously $P = 998244353 = 119 \cdot 2^{23} + 1$, primitive root $g = 3$).
- **Real Engineering Application:** **NIST FIPS 203 (ML-KEM / Kyber)** performs polynomial ring multiplication modulo $q = 3329$ directly in the **NTT domain** (`Section 4.3.1` of FIPS 203), cutting post-quantum key encapsulation latency by an order of magnitude!
- **Verified Execution:** `test_v7_01_number_theory_crt_and_fft_ntt` verifies `egcd`, CRT reconstruction, iterative Cooley–Tukey FFT convolution, and exact NTT mod `998244353` against $O(n^2)$ polynomial multiplication.
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** Standard 3-column desktop reading shell (collapsible outline left, serif prose + interactive labs center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search and breadcrumb bar.
- **Interactive Modules:** Tabs for `[Discovery Mystery]` | `[Proofs & Counterexamples]` | `[Executable Code]` | `[Worked Problems]` | `[Engineering Reality]`; progressive spoiler-free hint stepper; light/dark design tokens (`design-tokens.json`); WCAG 2.2 AA contrast ($\ge 4.5:1$), full keyboard navigation, `prefers-reduced-motion` static fallback, and skeleton/offline states.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
