#!/usr/bin/env python3
"""Unpack the 15 DSA Universe V10 bundles back into the original file tree.

Each original file inside a bundle is delimited by:
  <!-- ==================== FILE_START: <path> ==================== -->
  # FILE: `<path>`
  ...content...
  <!-- ==================== FILE_END: <path> ==================== -->

Non-Markdown files (.json, .py, .svg, .txt) are wrapped in 4-backtick
fenced code blocks whose fences are stripped on unpack.

Byte-exactness is enforced against PACKAGE_MANIFEST_SHA256.txt: for every
file the packager preserved content lines verbatim and put the fence (or
the end marker) on the next line, so the original bytes are either the
joined lines or the joined lines plus a final newline. Candidates are
tried in that order and the manifest picks the winner.
"""
import glob
import hashlib
import os
import re
import sys

SRC_DIR = "/tmp/arena-coding-uploads"
OUT_ROOT = "/home/user/DSA"
MANIFEST = os.path.join(
    OUT_ROOT, "DSA_UNIVERSE/12_QUALITY_AND_VERIFICATION/PACKAGE_MANIFEST_SHA256.txt"
)

START_RE = re.compile(r"^<!-- ==================== FILE_START: (.+?) ==================== -->$")
END_RE = re.compile(r"^<!-- ==================== FILE_END: (.+?) ==================== -->$")


def load_manifest():
    """path (relative to OUT_ROOT) -> expected sha256 hex digest."""
    manifest = {}
    if not os.path.exists(MANIFEST):
        return manifest
    with open(MANIFEST, encoding="utf-8") as fh:
        for line in fh:
            line = line.rstrip("\n")
            if not line.strip():
                continue
            digest, _, path = line.partition("  ")
            if len(digest) == 64 and path:
                manifest[path] = digest.lower()
    return manifest


def candidates(content_lines):
    """Plausible original byte sequences for a parsed content block."""
    raw = "\n".join(content_lines)
    out = [raw]
    if raw:
        out.append(raw + "\n")
    return out


def choose_content(path, content_lines, manifest, problems):
    expected = manifest.get(path)
    if expected is None:
        # Not covered by the manifest (i.e. the manifest file itself):
        # default to a single trailing newline, the common convention.
        raw = "\n".join(content_lines)
        return (raw + "\n") if raw else raw
    for cand in candidates(content_lines):
        if hashlib.sha256(cand.encode("utf-8")).hexdigest() == expected:
            return cand
    problems.append(
        f"checksum mismatch for {path}: no candidate matches manifest {expected[:16]}..."
    )
    return candidates(content_lines)[0]


def unpack():
    bundles = sorted(glob.glob(os.path.join(SRC_DIR, "*.md")))
    if not bundles:
        sys.exit(f"no bundles found in {SRC_DIR}")

    manifest = load_manifest()
    files = {}
    problems = []

    for bundle in bundles:
        with open(bundle, encoding="utf-8") as fh:
            lines = fh.read().split("\n")

        i = 0
        while i < len(lines):
            m = START_RE.match(lines[i])
            if not m:
                i += 1
                continue
            path = m.group(1)
            j = i + 1
            heading = f"# FILE: `{path}`"
            if j < len(lines) and lines[j] == heading:
                j += 1
            else:
                got = lines[j] if j < len(lines) else "EOF"
                problems.append(
                    f"{os.path.basename(bundle)}: heading mismatch for {path!r}: {got!r}"
                )

            content_lines = []
            k = j
            found_end = False
            while k < len(lines):
                em = END_RE.match(lines[k])
                if em and em.group(1) == path:
                    found_end = True
                    break
                content_lines.append(lines[k])
                k += 1
            if not found_end:
                problems.append(f"{os.path.basename(bundle)}: missing FILE_END for {path}")
                i = k + 1
                continue

            # Strip delimiter blank lines around the content.
            while content_lines and content_lines[0] == "":
                content_lines.pop(0)
            while content_lines and content_lines[-1] == "":
                content_lines.pop()

            ext = os.path.splitext(path)[1].lower()
            if ext != ".md":
                if content_lines and content_lines[0].startswith("````"):
                    content_lines.pop(0)
                else:
                    got = content_lines[0] if content_lines else "EOF"
                    problems.append(
                        f"{os.path.basename(bundle)}: missing fence open for {path}: {got!r}"
                    )
                if content_lines and content_lines[-1].strip() == "````":
                    content_lines.pop()
                else:
                    got = content_lines[-1] if content_lines else "EOF"
                    problems.append(
                        f"{os.path.basename(bundle)}: missing fence close for {path}: {got!r}"
                    )

            if path in files:
                problems.append(f"duplicate path: {path}")
            files[path] = choose_content(path, content_lines, manifest, problems)
            i = k + 1

    written = 0
    for path, content in sorted(files.items()):
        dest = os.path.join(OUT_ROOT, path)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest, "w", encoding="utf-8", newline="\n") as fh:
            fh.write(content)
        written += 1

    print(f"bundles : {len(bundles)}")
    print(f"parsed  : {len(files)} files")
    print(f"written : {written} files -> {OUT_ROOT}")

    # Self-verify against the manifest.
    ok = bad = missing = 0
    for path, expected in sorted(manifest.items()):
        dest = os.path.join(OUT_ROOT, path)
        if not os.path.exists(dest):
            missing += 1
            problems.append(f"manifest entry not written: {path}")
            continue
        with open(dest, "rb") as fh:
            actual = hashlib.sha256(fh.read()).hexdigest()
        if actual == expected:
            ok += 1
        else:
            bad += 1
            problems.append(f"sha256 mismatch after write: {path}")
    print(f"manifest: {ok} ok, {bad} mismatched, {missing} missing (of {len(manifest)})")

    if problems:
        print(f"\n{len(problems)} problem(s):")
        for p in problems:
            print("  -", p)
        return 1
    print("no parsing problems")
    return 0


if __name__ == "__main__":
    sys.exit(unpack())
