#!/usr/bin/env python3
"""Add topic tags to src/_data/publications.json from keywords in title/abstract.

Keeps any tags already set by hand (field "tags"); only adds new ones.
Keywords live in src/_data/pubtopics.json, so edit that file to tune tagging.
Run:  python3 tools/tag-publications.py
"""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent / "src" / "_data"
topics = json.loads((root / "pubtopics.json").read_text())
pubs = json.loads((root / "publications.json").read_text())
for p in pubs:
    text = " " + " ".join([p.get("title", ""), p.get("abstract", ""), p.get("keywords", "")]).lower() + " "
    tags = set(p.get("tags", []))
    for t in topics:
        if any(w in text for w in t["words"]):
            tags.add(t["id"])
    p["tags"] = sorted(tags)
pubs.sort(key=lambda p: (-int(p.get("year", 0)), p.get("title", "")))
(root / "publications.json").write_text(json.dumps(pubs, ensure_ascii=False, indent=1) + "\n")
print(f"Tagged {len(pubs)} publications")
