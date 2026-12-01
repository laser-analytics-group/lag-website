#!/usr/bin/env python3
"""Find DOIs and abstracts for the papers in src/_data/publications.json.

Runs in GitHub Actions (workflow "Fetch DOIs and abstracts"), because the
databases are not reachable from every machine. Resumable: papers that already
have an abstract in src/_data/abstracts.json are skipped, and results are saved
every 10 papers, so a stopped run loses little.

- Papers without a "doi": the title is matched in Crossref (similarity >= 0.9).
  Matches are written to tools/data/doi-matches.json for review; they are NOT
  added to publications.json automatically.
- Abstracts: Crossref, then PubMed, then OpenAlex (OpenAlex rate-limits hard).
"""
import json, re, time, html, difflib, pathlib, urllib.parse, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
UA = {"User-Agent": "lag-website-doi-lookup/1.0 (https://github.com/laser-analytics-group/lag-website)"}
ABS = ROOT / "src/_data/abstracts.json"
MATCH = ROOT / "tools/data/doi-matches.json"
oa_blocked = False

def get(url, tries=3):
    global oa_blocked
    oa = "openalex" in url
    if oa and oa_blocked: return None
    time.sleep(0.5 if oa else 0.15)
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20) as r:
                return r.read().decode("utf-8")
        except Exception as e:
            code = getattr(e, "code", 0)
            if code == 429 and oa:
                oa_blocked = True; print("  OpenAlex rate limit: skipping it from now on", flush=True); return None
            if code in (400, 404) or i == tries - 1:
                return None
            time.sleep(3 * (i + 1))

def norm(s):
    s = html.unescape(re.sub(r"<[^>]+>", " ", s or "")).lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def clean(a):
    a = html.unescape(re.sub(r"<[^>]+>", " ", a or ""))
    return re.sub(r"^\s*(abstract|summary)\s*", "", re.sub(r"\s+", " ", a).strip(), flags=re.I)

def crossref_search(p):
    q = urllib.parse.quote(f'{p["title"]} {p["authors"].split(",")[0]}')
    t = get(f"https://api.crossref.org/works?query.bibliographic={q}&rows=5&select=DOI,title,issued")
    best = (0, None)
    for w in (json.loads(t)["message"]["items"] if t else []):
        s = difflib.SequenceMatcher(None, norm(p["title"]), norm((w.get("title") or [""])[0])).ratio()
        if s > best[0]: best = (s, w)
    return best

def abstract(doi):
    t = get("https://api.crossref.org/works/" + urllib.parse.quote(doi))
    a = clean(json.loads(t)["message"].get("abstract")) if t else ""
    if a: return a, "crossref"
    t = get("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&term=" + urllib.parse.quote(f"{doi}[doi]"))
    ids = json.loads(t)["esearchresult"]["idlist"] if t else []
    if ids:
        x = get(f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&rettype=abstract&retmode=xml&id={ids[0]}") or ""
        a = clean(" ".join(re.findall(r"<AbstractText[^>]*>(.*?)</AbstractText>", x, re.S)))
        if a: return a, "pubmed"
    t = get("https://api.openalex.org/works/doi:" + urllib.parse.quote(doi))
    inv = (json.loads(t).get("abstract_inverted_index") if t else None) or {}
    if inv:
        return " ".join(w for _, w in sorted((i, w) for w, ids in inv.items() for i in ids)), "openalex"
    return "", ""

def main():
    pubs = json.loads((ROOT / "src/_data/publications.json").read_text())
    abstracts = json.loads(ABS.read_text()) if ABS.exists() else {}
    matches = {str(m["n"]): m for m in json.loads(MATCH.read_text())} if MATCH.exists() else {}
    def save():
        ABS.write_text(json.dumps(abstracts, ensure_ascii=False, indent=0, sort_keys=True) + "\n")
        MATCH.parent.mkdir(exist_ok=True)
        MATCH.write_text(json.dumps(sorted(matches.values(), key=lambda m: m["n"]), ensure_ascii=False, indent=1) + "\n")
    for k, p in enumerate(pubs):
        n = str(p["n"])
        doi = p.get("doi") or matches.get(n, {}).get("doi")
        if not doi and n not in matches:
            s, w = crossref_search(p)
            matches[n] = {"n": p["n"], "year": p["year"], "title": p["title"], "score": round(s, 3),
                          "matched_title": (w["title"][0] if w else ""), "doi": (w["DOI"].lower() if w and s >= 0.9 else "")}
            doi = matches[n]["doi"]
        if doi and n not in abstracts:
            a, src = abstract(doi)
            if a: abstracts[n] = a
            print(n, doi, src or "no abstract", flush=True)
        if k % 10 == 9: save()
    save()
    print(f"Abstracts {len(abstracts)}/{len(pubs)}; new DOI matches {sum(1 for m in matches.values() if m['doi'])}")

main()
