// V11 multi-language runner: merge sort fixtures (Java).
// Compiled with `javac` when available (skipped honestly when not — see
// test_v11_multi_language.py).
public class MergeSort {
    static void mergeSort(int[] a, int lo, int hi) { // [lo, hi)
        if (hi - lo < 2) return;
        int mid = lo + (hi - lo) / 2;
        mergeSort(a, lo, mid);
        mergeSort(a, mid, hi);
        int[] buf = new int[hi - lo];
        int i = lo, j = mid, k = 0;
        while (i < mid && j < hi) {
            buf[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
        }
        while (i < mid) buf[k++] = a[i++];
        while (j < hi) buf[k++] = a[j++];
        System.arraycopy(buf, 0, a, lo, hi - lo);
    }

    static boolean sorted(int[] a) {
        for (int i = 1; i < a.length; i++) {
            if (a[i - 1] > a[i]) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        int[] a = {5, 2, 9, 1, 5, 6, -3, 0, 100, 7, 7, 2};
        int[] expected = a.clone();
        java.util.Arrays.sort(expected);
        mergeSort(a, 0, a.length);
        if (!java.util.Arrays.equals(a, expected)) throw new AssertionError("mergeSort mismatch");
        if (!sorted(a)) throw new AssertionError("not sorted");
        int[] empty = {};
        mergeSort(empty, 0, 0);
        int[] one = {42};
        mergeSort(one, 0, 1);
        if (one[0] != 42) throw new AssertionError("single element broken");
        System.out.println("merge_sort OK");
        System.out.println("JAVA_FIXTURES_PASSED");
    }
}
