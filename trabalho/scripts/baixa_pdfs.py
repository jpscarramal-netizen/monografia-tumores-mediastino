# -*- coding: utf-8 -*-
"""Collect PDFs of the 40 included studies into saida/estudos_incluidos/pdfs (local copies, OA sources, publisher links)."""
import csv, glob, json, os, shutil, subprocess, sys, urllib.parse
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "saida", "estudos_incluidos", "pdfs")
os.makedirs(OUT, exist_ok=True)
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

def curl(url, dest=None):
    cmd = ["curl", "-sSL", "--max-time", "60", "-A", UA, url]
    if dest: cmd[1:1] = ["-o", dest]
    r = subprocess.run(cmd, capture_output=True)
    return r.stdout

def ok(p):
    return os.path.exists(p) and os.path.getsize(p) > 20000 and open(p, "rb").read(4) == b"%PDF"

def candidates(doi):
    c = []
    try:
        j = json.loads(curl(f"https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:%22{doi}%22&format=json&resultType=core"))
        for r in j["resultList"]["result"]:
            if r.get("pmcid"):
                c.append(f"https://europepmc.org/articles/{r['pmcid']}?pdf=render")
            for u in r.get("fullTextUrlList", {}).get("fullTextUrl", []):
                if u.get("documentStyle") == "pdf": c.append(u["url"])
    except Exception: pass
    try:
        j = json.loads(curl(f"https://api.crossref.org/works/{urllib.parse.quote(doi)}"))
        for l in j["message"].get("link", []):
            if "pdf" in l.get("content-type", "") or l["URL"].endswith("pdf"): c.append(l["URL"])
    except Exception: pass
    if doi.startswith(("10.1007/", "10.1186/")):
        c.append(f"https://link.springer.com/content/pdf/{doi}.pdf")
    if doi.startswith("10.1111/"):
        c.append(f"https://onlinelibrary.wiley.com/doi/pdfdirect/{doi}")
    return c

rows = list(csv.DictReader(open(os.path.join(ROOT, "trabalho", "busca", "incluidos_doi.csv"), encoding="utf-8")))
log = []
for i, r in enumerate(rows, 1):
    name = f"{i:02d}_{r['autor']}_{r['ano']}.pdf"
    dest = os.path.join(OUT, name)
    if ok(dest): log.append((name, "já existia", "")); continue
    loc = [p for p in glob.glob(os.path.join(ROOT, "entrada", "artigos", f"{r['autor']}_{r['ano']}*.pdf"))]
    if loc and ok(loc[0]):
        shutil.copy(loc[0], dest); log.append((name, "cópia local", loc[0])); continue
    src = ""
    for u in candidates(r["doi"]):
        curl(u, dest)
        if ok(dest): src = u; break
        if os.path.exists(dest): os.remove(dest)
    log.append((name, "baixado" if src else "FALTA", src or r["doi"]))
w = csv.writer(open(os.path.join(ROOT, "saida", "estudos_incluidos", "log_pdfs.csv"), "w", newline="", encoding="utf-8-sig"))
w.writerow(["arquivo", "status", "fonte"]); w.writerows(log)
for l in log: print(*l, sep=" | ")
print("OK:", sum(1 for l in log if l[1] != "FALTA"), "de", len(log))
