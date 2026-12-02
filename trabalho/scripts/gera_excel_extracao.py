# -*- coding: utf-8 -*-
"""Build the data-extraction workbook for the 40 included studies (saida/estudos_incluidos/extracao_dados.xlsx)."""
import csv, glob, os, re, sys, unicodedata
from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
sys.stdout.reconfigure(encoding="utf-8")
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
T = lambda *p: os.path.join(ROOT, *p)
OUT = T("saida", "estudos_incluidos", "extracao_dados.xlsx")

def key(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z]", "", s)

def rcsv(p):
    return list(csv.DictReader(open(p, encoding="utf-8-sig")))

inc = rcsv(T("trabalho", "busca", "incluidos_doi.csv"))
refs = [r for r in open(T("trabalho", "secoes", "referencias_estudos.md"), encoding="utf-8").read().split("\n\n") if r.strip()]
q1 = rcsv(T("trabalho", "secoes", "quadro1.csv"))
t1 = rcsv(T("trabalho", "secoes", "tabela1.csv"))
pdflog = {r["arquivo"]: r for r in rcsv(T("saida", "estudos_incluidos", "log_pdfs.csv"))}

def match(rows, autor, ano):
    for r in rows:
        a = r["autor_ano"]
        if key(a.split(",")[0].split(" ")[0]) == key(autor) and ano in a:
            return r
    return {}

notas = open(T("trabalho", "extracao_notas.md"), encoding="utf-8").read()
blocos = {}
for b in re.split(r"\n(?=### )", notas):
    m = re.match(r"### (\S+) (\d{4})", b)
    if m:
        blocos.setdefault((key(m.group(1)), m.group(2)), b.strip())

def ficha(autor, ano):
    for f in glob.glob(T("trabalho", "extracao", "*.md")):
        n = os.path.basename(f)[:-3]
        if "_" in n and key(n.rsplit("_", 1)[0]) == key(autor) and n.endswith(ano):
            return open(f, encoding="utf-8").read().strip(), "trabalho/extracao/" + os.path.basename(f)
    k = (key(autor), ano)
    if k in blocos:
        return blocos[k], "trabalho/extracao_notas.md"
    for (a, y), b in blocos.items():  # Shen 2026 was noted as "Shen 2025" (online year)
        if a == key(autor) and abs(int(y) - int(ano)) <= 1:
            return b, "trabalho/extracao_notas.md"
    return "NR", ""

HEAD = Font(bold=True, color="FFFFFF", name="Calibri", size=11)
FILL = PatternFill("solid", fgColor="1F497D")
THIN = Side(style="thin", color="BFBFBF")
BOX = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical="top")

def sheet(wb, title, headers, rows, widths):
    ws = wb.create_sheet(title)
    ws.append(headers)
    for r in rows:
        ws.append(r)
    for c in ws[1]:
        c.font, c.fill, c.alignment, c.border = HEAD, FILL, Alignment(wrap_text=True, vertical="center", horizontal="center"), BOX
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment, c.border = WRAP, BOX
    for i, w in enumerate(widths):
        ws.column_dimensions[chr(65 + i)].width = w
    ws.freeze_panes = "C2"
    ws.auto_filter.ref = ws.dimensions
    return ws

wb = Workbook(); wb.remove(wb.active)
r1, r2, r3, r6 = [], [], [], []
for i, s in enumerate(inc, 1):
    a, y, doi = s["autor"], s["ano"], s["doi"]
    ref = next((r for r in refs if doi in r), "")
    per = re.search(r"\*\*(.+?)\*\*", ref)
    q = match(q1, a, y); t = match(t1, a, y)
    pdf = f"{i:02d}_{a}_{y}.pdf"
    st = pdflog.get(pdf, {}).get("status", "")
    pdfcol = pdf if st != "FALTA" else "FALTA (sem PDF; extração feita no texto completo HTML/XML)"
    estudo = q.get("autor_ano", f"{a} et al., {y}")
    r1.append([i, estudo, per.group(1) if per else "", y, "https://doi.org/" + doi, q.get("pais_fonte", ""), q.get("desenho_nivel", ""),
               q.get("comparacao", ""), q.get("n", ""), q.get("populacao", ""), q.get("principais_achados", ""), pdfcol])
    r2.append([i, estudo, t.get("comparacao", ""), t.get("r0_margem", ""), t.get("perioperatorio", ""), t.get("oncologico", "")])
    txt, fonte = ficha(a, y)
    r3.append([i, estudo, fonte, txt[:32000]])
    r6.append([i, estudo, pdf, st, pdflog.get(pdf, {}).get("fonte", "")])

sheet(wb, "Quadro 1 - características", ["Nº", "Estudo", "Periódico", "Ano", "DOI", "País e fonte de dados", "Desenho e nível de evidência (OCEBM 2011)",
      "Comparação", "n", "População", "Principais achados", "PDF"], r1, [5, 24, 30, 7, 34, 34, 30, 16, 16, 34, 60, 26])
sheet(wb, "Tabela 1 - resultados", ["Nº", "Estudo", "Comparação", "R0 / margem", "Desfechos perioperatórios", "Desfechos oncológicos"], r2, [5, 24, 18, 40, 70, 60])
ws = sheet(wb, "Extração detalhada", ["Nº", "Estudo", "Arquivo de origem", "Ficha de extração (com o local de cada número no artigo)"], r3, [5, 24, 30, 140])
for row in ws.iter_rows(min_row=2):
    row[3].font = Font(name="Calibri", size=9)

pr = open(T("trabalho", "prisma_numeros.md"), encoding="utf-8").read()
exc = re.findall(r"^  - (.+?) \((.+)\)$", pr.split("## Elegibilidade")[1].split("## Incluídos")[0], flags=re.M)
sheet(wb, "Excluídos no texto completo", ["Nº", "Estudo", "Motivo da exclusão"], [[i, e[0], e[1]] for i, e in enumerate(exc, 1)], [5, 22, 80])
prisma = [["Identificação", "PubMed/MEDLINE", 415], ["Identificação", "Scopus", 589], ["Identificação", "Web of Science Core Collection", 463],
          ["Identificação", "Total", 1467], ["Identificação", "Duplicatas removidas", 755], ["Triagem", "Registros triados (título e resumo)", 712],
          ["Triagem", "Excluídos na triagem", 662], ["Triagem", "  população fora do escopo", 287], ["Triagem", "  desenho de menor peso", 196],
          ["Triagem", "  comparação fora do PICO", 101], ["Triagem", "  sem comparação entre vias de acesso", 76], ["Triagem", "  sem desfecho de interesse", 2],
          ["Elegibilidade", "Avaliados no texto completo", 50], ["Elegibilidade", "Excluídos no texto completo", 10], ["Inclusão", "Estudos incluídos", 40]]
sheet(wb, "PRISMA", ["Etapa", "Item", "n"], prisma, [16, 44, 10]).freeze_panes = "A2"
sheet(wb, "PDFs", ["Nº", "Estudo", "Arquivo", "Status", "Fonte"], r6, [5, 24, 26, 26, 60])
wb.save(OUT)
print(OUT)
print("sem ficha:", [r[1] for r in r3 if r[3] == "NR"])
print("sem Quadro 1:", [r[1] for r in r1 if not r[6]])
print("sem Tabela 1:", [r[1] for r in r2 if not r[2]])
print("excluidos:", len(exc))
