// V11 multi-language runner: Dijkstra shortest-path fixtures (Go).
// Compiled with `go` when available (skipped honestly when not — see
// test_v11_multi_language.py).
package main

import "fmt"

// edge is a package-level named type: Go treats a named struct type and an
// identical anonymous struct type as DIFFERENT types, so main's [][]edge must
// not be passed as [][]struct{ to, w int } (this broke the first CI run).
type edge struct{ to, w int }

func dijkstra(n int, adj [][]edge, src int) []int {
	const inf = int(1e9)
	dist := make([]int, n)
	used := make([]bool, n)
	for i := range dist {
		dist[i] = inf
	}
	dist[src] = 0
	for {
		v := -1
		for i := 0; i < n; i++ {
			if !used[i] && (v == -1 || dist[i] < dist[v]) {
				v = i
			}
		}
		if v == -1 || dist[v] >= inf {
			break
		}
		used[v] = true
		for _, e := range adj[v] {
			if dist[v]+e.w < dist[e.to] {
				dist[e.to] = dist[v] + e.w
			}
		}
	}
	return dist
}

func main() {
	// Fixture graph (same shape as the V10 test-graph): 0->1 (7), 0->2 (9),
	// 0->3 (14), 1->2 (10), 1->4 (15), 2->3 (11), 2->5 (2), 3->5 (9), 4->5 (6)
	adj := make([][]edge, 6)
	add := func(u, v, w int) { adj[u] = append(adj[u], edge{v, w}) }
	add(0, 1, 7)
	add(0, 2, 9)
	add(0, 3, 14)
	add(1, 2, 10)
	add(1, 4, 15)
	add(2, 3, 11)
	add(2, 5, 2)
	add(3, 5, 9)
	add(4, 5, 6)
	d := dijkstra(6, adj, 0)
	// Correct Dijkstra distances for the fixture graph above:
	// 0, 7, 9, min(14, 9+11), 7+15, min(9+2, 14+9, 22+6)
	want := []int{0, 7, 9, 14, 22, 11}
	for i, w := range want {
		if d[i] != w {
			fmt.Printf("MISMATCH node %d: got %d want %d\n", i, d[i], w)
			panic("fixture failed")
		}
	}
	fmt.Println("dijkstra OK")
	fmt.Println("GO_FIXTURES_PASSED")
}
