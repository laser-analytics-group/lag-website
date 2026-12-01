#!/usr/bin/env python3
"""Find DOIs and abstracts for the papers in src/_data/publications.json.

Runs in GitHub Actions (workflow "Fetch DOIs and abstracts"), because the
databases are not reachable from every machine. Matches each title against
OpenAlex, then Crossref; fetches abstracts from OpenAlex, Crossref or PubMed.
Writes tools/data/doi-matches.json (for review) and src/_data/abstracts.json.
Papers that already have a "doi" in publications.json are only topped up with
an abstract. Nothing in publications.json is changed by this script.
"""
import json, re, time, html, difflib, pathlib, urllib.parse, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
UA = {"User-Agent": "lag-website-doi-lookup/1.0 (https://github.com/laser-analytics-group/lag-website)"}

def get(url, tries=4):
    time.sleep(0.6 if "openalex" in url else 0.2)
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                return r.read().decode("utf-8")
        except Exception as e:
            if getattr(e, "code", 0) == 404 or i == tries - 1:
                print("  fail", url[:90], e); return None
            time.sleep((15 if getattr(e, "code", 0) == 429 else 2) * (i + 1))

def norm(s):
    s = html.unescape(re.sub(r"<[^>]+>", " ", s or "")).lower()
    return re.sub(r"[^a-z0-9]+", " ", s).strip()

def sim(a, b):
    return difflib.SequenceMatcher(None, norm(a), norm(b)).ratio()

def openalex(p):
    q = urllib.parse.quote(re.sub(r"[,:;|()]", " ", p["title"])[:250])
    y = int(p["year"])
    t = get(f"https://api.openalex.org/works?filter=title.search:{q},publication_year:{y-1}-{y+1}&per-page=5")
    best = None
    for w in (json.loads(t)["results"] if t else []):
        s = sim(p["title"], w.get("title") or "")
        if not best or s > best[0]: best = (s, w)
    return best

def crossref(p):
    q = urllib.parse.quote(f'{p["title"]} {p["authors"].split(",")[0]} {p["year"]}')
    t = get(f"https://api.crossref.org/works?query.bibliographic={q}&rows=5&select=DOI,title,abstract,issued")
    best = None
    for w in (json.loads(t)["message"]["items"] if t else []):
        s = sim(p["title"], (w.get("title") or [""])[0])
        if not best or s > best[0]: best = (s, w)
    return best

def oa_abstract(w):
    inv = (w or {}).get("abstract_inverted_index")
    if not inv: return ""
    pos = sorted((i, word) for word, ids in inv.items() for i in ids)
    return " ".join(word for _, word in pos)

def clean(a):
    a = html.unescape(re.sub(r"<[^>]+>", " ", a or ""))
    a = re.sub(r"^\s*(abstract|summary)\s*", "", re.sub(r"\s+", " ", a).strip(), flags=re.I)
    return a

def pubmed_abstract(doi):
    t = get("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&term="
            + urllib.parse.quote(f"{doi}[doi]"))
    ids = json.loads(t)["esearchresult"]["idlist"] if t else []
    if not ids: return ""
    x = get(f"https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&rettype=abstract&retmode=xml&id={ids[0]}") or ""
    return clean(" ".join(re.findall(r"<AbstractText[^>]*>(.*?)</AbstractText>", x, re.S)))

def main():
    pubs = json.loads((ROOT / "src/_data/publications.json").read_text())
    out, abstracts = [], {}
    for p in pubs:
        rec = {"n": p["n"], "year": p["year"], "title": p["title"], "journal": p["journal"]}
        doi, ab, src, score, mt = p.get("doi"), "", "", 0, ""
        if not doi:
            oa = openalex(p); time.sleep(0.15)
            if oa and oa[0] >= 0.9:
                score, mt, src = oa[0], oa[1].get("title"), "openalex"
                doi = (oa[1].get("doi") or "").replace("https://doi.org/", "")
                ab = oa_abstract(oa[1])
            if not doi:
                cr = crossref(p); time.sleep(0.3)
                if cr and cr[0] >= 0.9:
                    score, mt, src = cr[0], cr[1]["title"][0], "crossref"
                    doi, ab = cr[1]["DOI"], clean(cr[1].get("abstract"))
                elif not oa or (cr and cr[0] > oa[0]):
                    if cr: score, mt = cr[0], cr[1]["title"][0]
                elif oa: score, mt = oa[0], oa[1].get("title")
        if doi and not ab:
            t = get("https://api.openalex.org/works/doi:" + urllib.parse.quote(doi))
            ab = oa_abstract(json.loads(t)) if t else ""
            if not ab:
                t = get("https://api.crossref.org/works/" + urllib.parse.quote(doi))
                ab = clean(json.loads(t)["message"].get("abstract")) if t else ""
            if not ab:
                ab = pubmed_abstract(doi); time.sleep(0.4)
        rec.update(doi=(doi or "").lower(), source=src, score=round(score, 3), matched_title=mt or "", has_abstract=bool(ab))
        if ab: abstracts[str(p["n"])] = ab
        out.append(rec)
        print(p["n"], rec["doi"] or "-", rec["score"], "abs" if ab else "", flush=True)
    (ROOT / "tools/data").mkdir(exist_ok=True)
    (ROOT / "tools/data/doi-matches.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    (ROOT / "src/_data/abstracts.json").write_text(json.dumps(abstracts, ensure_ascii=False, indent=0) + "\n")
    print(f"DOIs {sum(1 for r in out if r['doi'])}/{len(out)}, abstracts {len(abstracts)}")

main()
