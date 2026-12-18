"""V11 multi-language CI runners: C++ (g++), Rust (rustc), Go, Java (javac).

Honest status: each language runs only when its toolchain exists in PATH;
otherwise the test SKIPS with an explicit reason (same discipline as the V6
suite's Go skip). A skip is never reported as a pass of unexecuted code.
"""

import os
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

V11_LANG_DIR = Path(__file__).resolve().parent / "v11_multi_language"


def _run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, check=True, timeout=60, **kw)


class TestCppRunners(unittest.TestCase):
    @unittest.skipUnless(shutil.which("g++"), "g++ unavailable")
    def test_cpp_binary_search_and_edit_distance_fixtures(self):
        with tempfile.TemporaryDirectory() as ws:
            src = Path(ws) / "binary_search.cpp"
            src.write_text((V11_LANG_DIR / "binary_search.cpp").read_text())
            binary = str(src.with_suffix(""))
            _run(["g++", "-std=c++17", "-Wall", "-Wextra", "-Werror",
                  "-O2", str(src), "-o", binary])
            out = _run([binary]).stdout
        self.assertIn("CPP_FIXTURES_PASSED", out)
        self.assertIn("binary_search OK", out)
        self.assertIn("edit_distance OK", out)


class TestRustRunner(unittest.TestCase):
    @unittest.skipUnless(shutil.which("rustc"), "rustc unavailable")
    def test_rust_edit_distance_fixtures(self):
        with tempfile.TemporaryDirectory() as ws:
            src = Path(ws) / "edit_distance.rs"
            src.write_text((V11_LANG_DIR / "edit_distance.rs").read_text())
            binary = str(src.with_suffix(""))
            _run(["rustc", "-O", "--edition", "2021", str(src), "-o", binary])
            out = _run([binary]).stdout
        self.assertIn("RUST_FIXTURES_PASSED", out)


class TestGoRunner(unittest.TestCase):
    @unittest.skipUnless(shutil.which("go"), "Go unavailable")
    def test_go_dijkstra_fixtures(self):
        version = subprocess.run(["go", "version"], capture_output=True, text=True, timeout=5)
        match = re.match(r"go version go(\d+)\.(\d+)", version.stdout)
        if version.returncode != 0 or not match or tuple(map(int, match.groups())) < (1, 21):
            self.skipTest("a Go compiler version 1.21 or later is required")
        with tempfile.TemporaryDirectory() as ws:
            src = Path(ws) / "shortest_path.go"
            src.write_text((V11_LANG_DIR / "shortest_path.go").read_text())
            binary = str(src.with_suffix(""))
            _run(["go", "build", "-o", binary, str(src)],
                 env={**os.environ, "GOTOOLCHAIN": "local", "GOPROXY": "off"})
            out = _run([binary]).stdout
        self.assertIn("GO_FIXTURES_PASSED", out)
        self.assertIn("dijkstra OK", out)


class TestJavaRunner(unittest.TestCase):
    @unittest.skipUnless(shutil.which("javac"), "javac unavailable")
    def test_java_merge_sort_fixtures(self):
        with tempfile.TemporaryDirectory() as ws:
            src = Path(ws) / "MergeSort.java"
            src.write_text((V11_LANG_DIR / "MergeSort.java").read_text())
            _run(["javac", "-d", ws, str(src)], cwd=ws)
            out = _run(["java", "-cp", ws, "MergeSort"], cwd=ws).stdout
        self.assertIn("JAVA_FIXTURES_PASSED", out)
        self.assertIn("merge_sort OK", out)


if __name__ == "__main__":
    unittest.main()
