// V11 multi-language runner: binary search + edit distance fixtures (C++17).
// Compiled and executed by test_v11_multi_language.py when g++ is available.
#include <iostream>
#include <vector>
#include <string>
#include <cassert>
#include <algorithm>

static int binary_search_i(const std::vector<int>& a, int target) {
    int lo = 0, hi = static_cast<int>(a.size()) - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

static int edit_distance(const std::string& x, const std::string& y) {
    int n = (int)x.size(), m = (int)y.size();
    std::vector<int> prev(m + 1, 0), cur(m + 1, 0);
    for (int j = 0; j <= m; ++j) prev[j] = j;
    for (int i = 1; i <= n; ++i) {
        cur[0] = i;
        for (int j = 1; j <= m; ++j) {
            int cost = (x[i - 1] == y[j - 1]) ? 0 : 1;
            cur[j] = std::min({prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost});
        }
        prev = cur;
    }
    return prev[m];
}

int main() {
    // Fixture 1: binary search on a sorted fixture
    std::vector<int> a = {1, 3, 5, 7, 9, 11};
    assert(binary_search_i(a, 7) == 3);
    assert(binary_search_i(a, 4) == -1);
    assert(binary_search_i(a, 1) == 0);
    assert(binary_search_i(a, 11) == 5);
    std::cout << "binary_search OK\n";

    // Fixture 2: edit distance (the canonical unit-test triple)
    assert(edit_distance("kitten", "sitting") == 3);
    assert(edit_distance("", "abc") == 3);
    assert(edit_distance("same", "same") == 0);
    std::cout << "edit_distance OK\n";

    std::cout << "CPP_FIXTURES_PASSED\n";
    return 0;
}
