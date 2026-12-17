# Computational Geometry — Exact Predicates, Convex Hull, Line Sweep, Rotating Calipers, and Closest Pair

**Canonical ID:** `ALG-COMP-GEOM-001` | **Internal Milestone:** V7 (Phase G) | **Code Verification:** `verified_executed` (`test_v7_to_v10_expansion.py`)

## 1. The Cardinal Rule of Geometry: Never Divide or Use Angles When Cross Products Suffice
Beginner geometry code computes `atan2` angles or slopes `(y2 - y1) / (x2 - x1)`, triggering division-by-zero on vertical lines and floating-point precision drift on near-collinear points. Instead, the **2D Signed Cross Product** uses **exact integer arithmetic**:
$$\text{orient}(A, B, C) = (B_x - A_x)(C_y - A_y) - (B_y - A_y)(C_x - A_x).$$
- $> 0$: counter-clockwise (left turn); $< 0$: clockwise (right turn); $= 0$: collinear!

## 2. Exact Segment Intersection & Bentley–Ottmann Line Sweep
Two segments $AB$ and $CD$ intersect iff either they straddle each other ($\text{orient}(A,B,C)\cdot\text{orient}(A,B,D) < 0$ and symmetrically for $CD$) or an endpoint lies on the opposite segment (collinear bounding-box check). To detect *any* intersection among $n$ segments without $O(n^2)$ pairwise checks, **Shamos–Hoey / Bentley–Ottmann Line Sweep** sweeps a vertical line $x$ across sorted segment endpoints, maintaining active segments ordered by $y(x)$ in a balanced BST and testing only **adjacent neighbors** in **$O((n + k)\log n)$** time (powers CAD/VLSI design-rule checking and GIS polygon overlay).

## 3. Andrew's Monotone Chain Convex Hull ($O(n \log n)$)
Sort points lexicographically by $(x, y)$, then build the lower hull left-to-right and upper hull right-to-left, popping the last point whenever `orient(hull[-2], hull[-1], p) <= 0`. Unlike Graham Scan, Andrew's Monotone Chain avoids polar-angle sorting entirely, handles collinear points cleanly, and runs with exact integer comparisons.

## 4. Rotating Calipers ($O(n)$ Diameter) & Divide-and-Conquer Closest Pair ($O(n \log n)$)
- **Rotating Calipers (Shamos, 1978):** The farthest pair of points (diameter of a point set) must be antipodal vertices of the **Convex Hull**. Two parallel support lines rotate around the hull in a single linear pass ($O(n)$ after hull construction).
- **Closest Pair of Points:** Split points by median $x$, recurse on left/right to obtain $\delta = \min(\delta_L, \delta_R)$, then check only points in the vertical strip $|x - x_{\text{mid}}| < \delta$ sorted by $y$. By a classic packing argument, each point needs to compare against **at most 7 subsequent points** in the strip $\implies T(n) = 2T(n/2) + O(n) = O(n \log n)$!
- **Verified Execution:** `test_v7_02_computational_geometry_suite` differential-tests Exact Segment Intersection, Andrew's Monotone Chain Convex Hull, Rotating Calipers Diameter, and $O(n \log n)$ Closest Pair against $O(n^2)$ brute force across randomized point clouds.
## Local Website Presentation & Interaction Specification
- **Layout & Navigation:** Standard 3-column desktop reading shell (collapsible outline left, serif prose + interactive labs center, Direct-Reference Quick Card right); 2-column tablet; stacked mobile; persistent `Cmd+K` hybrid search and breadcrumb bar.
- **Interactive Modules:** Tabs for `[Discovery Mystery]` | `[Proofs & Counterexamples]` | `[Executable Code]` | `[Worked Problems]` | `[Engineering Reality]`; progressive spoiler-free hint stepper; light/dark design tokens (`design-tokens.json`); WCAG 2.2 AA contrast ($\ge 4.5:1$), full keyboard navigation, `prefers-reduced-motion` static fallback, and skeleton/offline states.

---

## Creative and Implementation Freedom

See the shared [Creative and Implementation Freedom Policy](00_START_HERE/MASTER_PROJECT_SPECIFICATION.md#creative-and-implementation-freedom). The implementing model retains full creative, visual, pedagogical, and technical freedom while preserving technical accuracy, verifiable citations, honest verification status, WCAG 2.2 AA accessibility, and the curiosity-first spirit of **DSA Universe** (*Never stop asking why.*).
