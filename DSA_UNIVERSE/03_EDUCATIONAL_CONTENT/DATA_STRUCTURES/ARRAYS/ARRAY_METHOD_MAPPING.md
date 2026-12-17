# Arrays — Multi-Language & Standard Library API Mapping

Distinguishes **language-guaranteed specifications** from **runtime-specific implementations**.

| Language | Static / Fixed Array | Dynamic Array | Growth Factor (Verified) | Key Standard APIs & Complexity |
| :--- | :--- | :--- | :--- | :--- |
| **C (C11/C23)** | `T a[N]` (stack/static) | Manual `malloc` / `realloc` | User-defined | `memcpy`/`memmove` ($O(n)$), `qsort` (impl-defined), `bsearch` ($O(\log n)$). No bounds checking. |
| **C++ (C++20)** | `std::array<T, N>` | `std::vector<T>` | GCC libstdc++: `2.0x`; MSVC: `1.5x` | `push_back` ($O(1)$ amort.), `reserve(n)`, `std::sort` (IntroSort $O(n \log n)$), `std::span<T>` ($O(1)$ view). |
| **Java (OpenJDK 8–22)** | `T[]` / `int[]` (`a.length` property) | `java.util.ArrayList<E>` | `1.5x` (`oldCap + (oldCap >> 1)`) | `Arrays.sort(int[])` (**Dual-Pivot Quicksort**, Yaroslavskiy/Bentley/Bloch); `Arrays.sort(Object[])` (**TimSort**, stable); `Arrays.binarySearch` ($O(\log n)$); `System.arraycopy` (JVM intrinsic). |
| **Python (CPython 3.12+)** | `array.array('i', ...)` (typed) | `list` (array of `PyObject*`) | `~1.125x` (`(s + (s >> 3) + 6) & ~3`) | `list.append` ($O(1)$ amort.), `list.sort()` (**TimSort** with Powersort merge policy, $O(n \log n)$ worst / $O(n)$ nearly sorted), slicing `a[l:r]` ($O(r-l)$ copy). |
| **JavaScript / TS (V8)** | `Int32Array`, `Float64Array` (TypedArrays) | `Array` (adaptive elements kind) | Engine-dependent (~1.5x in V8) | `push`/`pop` ($O(1)$ amort.), `shift`/`unshift` ($O(n)$), `Array.prototype.sort` (TimSort in V8, guaranteed stable since ES2019). |
| **Rust** | `[T; N]` | `Vec<T>` | `2.0x` (amortized) | `push`, `with_capacity`, `slice::sort` (drift/merge stable $O(n \log n)$), `sort_unstable` (pdqsort), zero-cost slices `&[T]`. |
| **Go** | `[N]T` (value type!) | `[]T` (slice header: ptr, len, cap) | `2.0x` below 256, smoothing toward `1.25x` | `append`, `copy`, `slices.Sort` (pdqsort), `slices.SortStableFunc`. Passing `[N]T` copies the whole array! |
---

## Creative and Implementation Freedom

The specifications in this document establish educational objectives, technical requirements, design intentions, and quality standards for Arrays multi-language API mapping. They are not restrictions on creativity.

The implementation model has complete creative, intellectual, visual, architectural, and technical freedom to improve the proposed solution. It may introduce better layouts, interactions, animations, components, visualizations, technologies, narrative experiences, and architectural approaches, and it may reorganize content and improve presentation where appropriate.

It must preserve technical accuracy, educational depth, verified research, accessibility, content relationships, and the fundamental vision of DSA Universe. It must not silently remove required content or functionality. Document significant deviations and explain why the new approach is better.
