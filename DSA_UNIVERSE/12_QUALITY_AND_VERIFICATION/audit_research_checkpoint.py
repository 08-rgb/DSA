"""Check structural integrity independently of educational and rendering review."""

import hashlib
import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from graphlib import TopologicalSorter
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
REGISTRIES = ROOT / "11_STRUCTURED_DATA"
MATH_ORIGINAL = ROOT / "00_START_HERE/ORIGINAL_MASTER_PROMPT.md"
ORIGINAL_HASH = "2ee0844038292af02124b82efb49f16a3f97600996d571cd287566b2dcb7512f"


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate JSON key: {key}")
        result[key] = value
    return result


def main():
    errors = []
    warnings = []
    by_file = {}
    ids = {}
    degree = Counter()
    docs = sorted(p for p in ROOT.rglob("*.md") if ".git" not in p.parts)
    for path in docs + sorted(REGISTRIES.glob("*.json")):
        text = path.read_text(encoding="utf-8")
        if re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", text):
            errors.append(f"unintended control byte: {path.relative_to(ROOT)}")
        if path.suffix == ".json":
            by_file[path.stem] = json.loads(text, object_pairs_hook=unique_keys)
    for name, payload in by_file.items():
        if name in {"research-progress", "research-progress.schema", "design-tokens"}:
            continue
        for record in payload[name]:
            if "id" not in record:
                continue
            id_ = record["id"]
            if id_ in ids:
                errors.append(f"duplicate canonical ID: {id_}")
            ids[id_] = record
    fields = ("topics", "featured_cases", "sources", "source_ids", "target_entity", "topic_id")
    for id_, record in ids.items():
        for field in fields:
            values = record.get(field, [])
            values = [values] if isinstance(values, str) else values
            for target in values:
                if target not in ids:
                    errors.append(f"{id_} {field} references missing {target}")
                degree.update([id_, target])
        for field in ("content_path", "followup_content_path", "presentation_path", "solution_path", "spec_path"):
            if field in record and not (ROOT / record[field]).is_file():
                errors.append(f"{id_} missing path {record[field]}")

    graph = defaultdict(set)
    for name in ("relationships", "prerequisites"):
        seen = set()
        for edge in by_file[name][name]:
            source, target = edge["source"], edge["target"]
            key = (source, edge.get("relation", "prerequisite-of"), target)
            if key in seen:
                errors.append(f"duplicate relationship: {key}")
            seen.add(key)
            if source not in ids or target not in ids:
                errors.append(f"unknown endpoint: {key}")
            degree.update([source, target])
            if name == "prerequisites":
                graph[target].add(source)
    tuple(TopologicalSorter(graph).static_order())

    progress = by_file["research-progress"]
    try:
        import jsonschema
    except ImportError:
        warnings.append("jsonschema unavailable; schema validation skipped")
    else:
        jsonschema.validate(progress, by_file["research-progress.schema"])
    for unit in progress["units"]:
        if unit["id"] not in ids:
            errors.append(f"progress for unknown unit {unit['id']}")
        for file in unit["files"]:
            if not (ROOT / file).is_file():
                errors.append(f"progress file missing: {file}")
    code_locations = {}
    canonical_snippet_files = [
        *sorted((ROOT / "03_EDUCATIONAL_CONTENT/RESEARCH_CONTINUATION").glob("*.md")),
        *sorted((ROOT / "05_PROBLEM_ENCYCLOPEDIA").glob("*WORKED_PROBLEMS.md")),
    ]
    for path in canonical_snippet_files:
        for code_id in re.findall(r"^`{3}\{\.[\w+-]+ #([A-Z0-9-]+)\}$", path.read_text(), flags=re.M):
            if code_id in code_locations:
                errors.append(f"repeated canonical code ID: {code_id}")
            code_locations[code_id] = path
    for id_, record in [*ids.items(), *((row["id"], row) for row in progress["units"])]:
        for code_id in record.get("code_ids", []):
            if code_id not in code_locations:
                errors.append(f"{id_} uses unknown displayed code ID: {code_id}")
    print(f"{len(code_locations)} addressable code snippets in canonical continuation files.")
    for path in sorted((ROOT / "07_WEBSITE_DESIGN").rglob("*.svg")):
        if not ET.parse(path).getroot().tag.endswith("}svg"):
            errors.append(f"unrecognized SVG root: {path.name}")
    local_links = 0
    for path in docs:
        if "V3_HISTORICAL_RECORDS" in path.parts:
            continue
        text = re.sub(r"```[^\n]*\n.*?^```", "", path.read_text(), flags=re.M | re.S)
        for link in re.findall(r"!?\[[^\]\n]+\]\(([^ )\n]+)\)", text):
            if link.startswith(("#", "http:", "https:", "mailto:")):
                continue
            location = path.parent / unquote(link.split("#", 1)[0])
            local_links += 1
            if not location.exists():
                errors.append(f"{path.relative_to(ROOT)} links to missing {link}")
    if hashlib.sha256(MATH_ORIGINAL.read_bytes()).hexdigest() != ORIGINAL_HASH:
        errors.append("verbatim V3 original master prompt changed")

    print(f"{len(docs)} Markdown files, {len(by_file)} JSON files, {len(ids)} canonical IDs")
    print(f"{local_links} relative Markdown links; {len(graph)} prerequisite targets")
    print(f"{sum(not degree[id_] for id_ in ids)} canonical IDs have no checked relationship or metadata links.")
    for line in warnings:
        print("WARNING:", line)
    for line in errors:
        print("ERROR:", line)
    print(f"{len(errors)} structural errors.")
    return bool(errors)


if __name__ == "__main__":
    sys.exit(main())
