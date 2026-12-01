#!/usr/bin/env python3
"""Suggest topic tags for NEW papers in src/_data/publications.json.

Tags on existing papers were checked by hand and are never changed by this script.
It only fills in papers that have no "tags" field yet, using keywords from
src/_data/pubtopics.json. Check its suggestions before publishing.
Run:  python3 tools/tag-publications.py
"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent / "src" / "_data"
topics = json.loads((root / "pubtopics.json").read_text())
pubs = json.loads((root / "publications.json").read_text())
new = 0
for p in pubs:
    if "tags" in p:
        continue
    text = " " + " ".join([p.get("title", ""), p.get("journal", "")]).lower() + " "
    p["tags"] = sorted({t["id"] for t in topics if any(w in text for w in t["words"])})
    new += 1
pubs.sort(key=lambda p: (-int(p.get("year", 0)), p.get("n", 0)))
(root / "publications.json").write_text(json.dumps(pubs, ensure_ascii=False, indent=1) + "\n")
print(f"Suggested tags for {new} new paper(s); {len(pubs)} in total")
