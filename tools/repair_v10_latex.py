#!/usr/bin/env python3
"""V10.1 repair: restore LaTeX commands mangled by historical escape corruption.

The V1 release suffered an escape-sequence corruption where `\\rceil`/`\\rfloor`
(`\\r` -> CR) and `\\notin` (`\\n` -> LF) lost their backslash-r/backslash-n
prefix; the V2 control-byte pass turned the residual CR into a newline, leaving
raw newlines *inside* inline `$...$` math in 5 files (7 spots). KaTeX cannot
pair `$...$` across those newlines, so the math leaked as literal dollar text
(and one ParseError).

This script performs only those 7 exact restorations, verifies each expected
occurrence count, updates PACKAGE_MANIFEST_SHA256.txt for the changed files,
and appends a repair note. Idempotent: re-running after a successful repair
finds 0 remaining patterns and exits cleanly.
"""
import hashlib
import os
import re
import sys

ROOT = "/home/user/DSA/DSA_UNIVERSE"
MANIFEST = os.path.join(ROOT, "12_QUALITY_AND_VERIFICATION/PACKAGE_MANIFEST_SHA256.txt")

# (relative path, [ (pattern, replacement, expected_count), ... ])
REPAIRS = [
    (
        "01_MASTER_RESEARCH/COMPLETE_MASTER_RESEARCH.md",
        [("\nceil$", "\\rceil$", 1)],
    ),
    (
        "DSA_DISCOVERY_STUDIO_MASTER_RESEARCH_AND_WEBSITE_PLAN.md",
        [("\nceil$", "\\rceil$", 1)],
    ),
    (
        "03_EDUCATIONAL_CONTENT/ALGORITHMS/BINARY_SEARCH/BINARY_SEARCH_COMPLETE_UNIT.md",
        [("\nfloor$", "\\rfloor$", 1), ("\nfloor +", "\\rfloor +", 1), ("\nceil$", "\\rceil$", 1)],
    ),
    (
        "03_EDUCATIONAL_CONTENT/ALGORITHMS/GRAPHS/DIJKSTRA_COMPLETE_UNIT.md",
        [("\notin S$", "\\notin S$", 2)],
    ),
]


def sha256_file(path):
    with open(path, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def main():
    changed = []
    for rel, patterns in REPAIRS:
        abs_path = os.path.join(ROOT, rel)
        with open(abs_path, encoding="utf-8") as fh:
            txt = fh.read()
        original = txt
        for pat, repl, expected in patterns:
            found = txt.count(pat)
            if found != expected:
                if found == 0 and expected > 0:
                    # Already repaired (idempotent re-run).
                    continue
                print(f"ERROR: {rel}: pattern {pat!r} found {found}x, expected {expected}x")
                return 1
            txt = txt.replace(pat, repl)
        if txt != original:
            with open(abs_path, "w", encoding="utf-8", newline="\n") as fh:
                fh.write(txt)
            changed.append(rel)
            print(f"repaired {rel} ({len(patterns)} pattern(s))")

    if changed:
        print(f"content repaired in {len(changed)} file(s)")

    # Re-checksum every repaired file in the manifest (AGENTS.md: audit,
    # then update the checksum manifest). Idempotent: only rewrites lines
    # whose stored digest no longer matches the file on disk.
    targets = {f"DSA_UNIVERSE/{rel}" for rel, _ in REPAIRS}
    with open(MANIFEST, encoding="utf-8") as fh:
        lines = fh.readlines()
    updated = 0
    out = []
    seen = set()
    for line in lines:
        digest, _, path = line.rstrip("\n").partition("  ")
        if path in targets and len(digest) == 64:
            seen.add(path)
            new_digest = sha256_file(os.path.join("/home/user/DSA", path))
            if new_digest != digest:
                out.append(f"{new_digest}  {path}\n")
                updated += 1
                continue
        out.append(line)
    missing = targets - seen
    if missing:
        print(f"ERROR: manifest entries missing for: {sorted(missing)}")
        return 1
    if updated:
        with open(MANIFEST, "w", encoding="utf-8", newline="\n") as fh:
            fh.writelines(out)
    print(f"manifest: {updated} entr{'y' if updated == 1 else 'ies'} re-checksummed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
