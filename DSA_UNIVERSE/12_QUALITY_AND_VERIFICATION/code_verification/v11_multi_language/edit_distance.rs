// V11 multi-language runner: edit distance fixtures (Rust).
// Compiled with `rustc` when available (skipped honestly when not — see
// test_v11_multi_language.py).

fn edit_distance(x: &str, y: &str) -> usize {
    let xv: Vec<char> = x.chars().collect();
    let yv: Vec<char> = y.chars().collect();
    let mut prev: Vec<usize> = (0..=yv.len()).collect();
    let mut cur = vec![0usize; yv.len() + 1];
    for i in 1..=xv.len() {
        cur[0] = i;
        for j in 1..=yv.len() {
            let cost = if xv[i - 1] == yv[j - 1] { 0 } else { 1 };
            cur[j] = (prev[j] + 1).min(cur[j - 1] + 1).min(prev[j - 1] + cost);
        }
        std::mem::swap(&mut prev, &mut cur);
    }
    prev[yv.len()]
}

fn main() {
    assert_eq!(edit_distance("kitten", "sitting"), 3);
    assert_eq!(edit_distance("", "abc"), 3);
    assert_eq!(edit_distance("same", "same"), 0);
    println!("edit_distance OK");
    println!("RUST_FIXTURES_PASSED");
}
