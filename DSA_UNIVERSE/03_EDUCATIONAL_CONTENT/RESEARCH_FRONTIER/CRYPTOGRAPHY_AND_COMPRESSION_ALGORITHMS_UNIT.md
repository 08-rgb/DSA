# Cryptography, Post-Quantum Lattices (ML-KEM), and Modern Data Compression (LZ77, BWT, ANS)

**Canonical ID:** `FRONTIER-CRYPTO-COMP-001` | **Internal Milestone:** V9 (Phase J) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)  
**Primary Source:** NIST FIPS 203 (August 13, 2024), *"Module-Lattice-Based Key-Encapsulation Mechanism Standard (ML-KEM),"* (`https://csrc.nist.gov/pubs/fips/203/final`, `https://nvlpubs.nist.gov/nistpubs/fips/nist.fips.203.pdf`).

> **Engineering Security Boundary:** Educational cryptographic implementations below illustrate algebraic structure and correctness invariants only. Production cryptography MUST use audited, constant-time libraries (OpenSSL, BoringSSL, libsodium, `ring`) to prevent timing, cache, and power side-channel leaks.

## 1. Classical & Post-Quantum Cryptography
- **Symmetric & Hashing:** AES-GCM (authenticated encryption via Galois Field $\text{GF}(2^{128})$ polynomial MAC) and SHA-256 / SHA-3 (Keccak Sponge construction).
- **Why Post-Quantum Cryptography (PQC) Became Urgent:** Shor's quantum algorithm breaks RSA and Elliptic-Curve Diffie–Hellman in polynomial time. On August 13, 2024, NIST standardized **FIPS 203 (ML-KEM / Kyber)** with parameter sets `ML-KEM-512`, `ML-KEM-768`, and `ML-KEM-1024`, grounded in **Module Learning With Errors (MLWE)**: recovering a secret vector $s$ from noisy linear equations $b = As + e \pmod q$ ($q = 3329$) is believed hard even for quantum computers! And its fast polynomial multiplication uses **NTT** (Phase G)!

## 2. Data Compression Algorithms: LZ77, BWT, and ANS (Zstandard)
- **LZ77 (Ziv & Lempel, 1977):** Replaces repeated substrings with `(distance, length)` back-references inside a sliding window using hash chains—the foundation of `DEFLATE`/`gzip`, `PNG`, and `LZ4`.
- **Burrows–Wheeler Transform (BWT, 1994) + Move-to-Front:** Reversibly permutes a string by sorting all cyclic rotations and taking the last column—clustering identical characters together so Run-Length Encoding and Huffman achieve dramatic compression (`bzip2`) AND enabling the **FM-Index** for genome search!
- **Asymmetric Numeral Systems (ANS — Jarek Duda, 2009):** Matches **Arithmetic Coding's** near-Shannon-entropy fractional-bit compression at **Huffman's** single-table-lookup speed—powering **Zstandard (`zstd`)**, Apple `LZFSE`, and JPEG XL!
- **Verified Execution:** `test_v9_01_lz77_bwt_and_toy_lwe` verifies exact lossless LZ77 round-trip, exact BWT + LF-mapping inverse round-trip, and toy LWE noisy linear encryption/decryption recovery.
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** 3-column desktop reading shell (collapsible outline left, serif prose + domain lab center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search.
- **Interactive Modules:** Tabs for `[Domain Mystery]` | `[Mathematical Foundations]` | `[Verified Reference Code]` | `[Worked Problems]` | `[Engineering Reality]`; progressive hint controls; light/dark tokens (`design-tokens.json`); WCAG 2.2 AA contrast, keyboard navigation, and `prefers-reduced-motion` support.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
