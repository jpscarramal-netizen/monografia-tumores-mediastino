# -*- coding: utf-8 -*-
"""Oral presentation of the monograph in JP's CNS 2026 mini-oral model (IVT vs MT, DMVO v4).

Reuses the model's own helpers (cns2026-posters/cns_deck.py): navy band on top, section
title with a short navy rule, white boxes with navy border, big numbers, orange as the
second arm, results slide = outcome on the left + big effect on the right. The CNS logo
is left out (different congress); the band carries the university name instead.

Every number comes from saida/monografia_tumores_mediastino_v3.docx (JP's edited version).
Speaker notes come from trabalho/apresentacao/notas.json (one per slide, in order).
Run: python -I trabalho/scripts/gera_apresentacao_cns.py
"""
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MODEL = os.path.abspath(os.path.join(ROOT, "..", "cns2026-posters"))
sys.path.insert(0, MODEL)

from pptx.util import Inches  # noqa: E402
from pptx.dml.color import RGBColor  # noqa: E402
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR  # noqa: E402
from pptx.enum.shapes import MSO_SHAPE  # noqa: E402

import cns_deck  # noqa: E402
from cns_base import WHITE, text, autocrop  # noqa: E402
from cns_group import BAND, shape, wrapped_lines  # noqa: E402
from cns_deck import (_deck, _section, W, H, MARGIN, BOT_H, TOP_H, INK, MUTED, RULE, HAIR,  # noqa: E402
                      T_TITLE, footnote, note_box, note_h, slide_bullets, slide_cards,
                      slide_figure_side)

ORANGE = RGBColor(0xF8, 0x98, 0x00)
CROPS = os.path.join(os.environ.get("TEMP", "."), "mediastino_crops")
os.makedirs(CROPS, exist_ok=True)
PRISMA = os.path.join(ROOT, "trabalho", "figuras", "figura1_prisma.png")
OUT = os.path.join(ROOT, "saida", "apresentacao", "apresentacao_congresso_mediastino_modelo_CNS.pptx")
NOTES = json.load(open(os.path.join(ROOT, "trabalho", "apresentacao", "notas.json"), encoding="utf-8"))
AUTORES = "[NOMES DO GRUPO 6]"
INST = "Universidade Federal de Ouro Preto (UFOP)"

_model_frame = cns_deck._frame


def frame(prs, logo=True):
    """Model frame without the CNS logo; the band carries the institution."""
    sl = _model_frame(prs, logo=False)
    if logo:
        text(sl, W - 0.45 - 6.0, 0.0, 6.0, TOP_H, [[(INST, 14.0, True, WHITE)]],
             align=PP_ALIGN.RIGHT, anchor=MSO_ANCHOR.MIDDLE)
    return sl


cns_deck._frame = frame  # the model's slide_* functions look _frame up at call time
_model_note_box = cns_deck.note_box
cns_deck.note_box = lambda sl, x, y, w, body, title="Nota:", pt=16.0: _model_note_box(sl, x, y, w, body, title=title, pt=pt)
_model_note_h = cns_deck.note_h
cns_deck.note_h = lambda w, body, title="Nota:", pt=16.0: _model_note_h(w, body, title=title, pt=pt)


def cover(prs):
    sl = frame(prs, logo=False)
    title = "Estado atual do tratamento cirúrgico dos tumores do mediastino anterior"
    pt = T_TITLE
    n = wrapped_lines(title, W - 1.8, pt, bold=True)
    th = n * pt / 72.0 * 1.34
    y0 = 1.55
    text(sl, 0.90, y0, W - 1.8, th, [[(title, pt, True, INK)]], align=PP_ALIGN.CENTER, spacing=1.06)
    y = y0 + th + 0.30
    shape(sl, (W - 3.2) / 2, y, 3.2, 0.055, fill=RULE, kind=MSO_SHAPE.RECTANGLE)
    text(sl, 0.90, y + 0.26, W - 1.8, 0.40,
         [[("Revisão sistemática das abordagens aberta, videotoracoscópica e robótica", 22.0, True, INK)]],
         align=PP_ALIGN.CENTER)
    text(sl, 0.90, y + 0.95, W - 1.8, 0.40, [[(AUTORES, 18.0, True, ORANGE)]], align=PP_ALIGN.CENTER)
    text(sl, 0.90, y + 1.45, W - 1.8, 0.36, [[(INST, 15.0, False, INK)]], align=PP_ALIGN.CENTER)
    return sl


def question(prs, label, q):
    sl = frame(prs)
    y = _section(sl, label)
    avail = H - BOT_H - 0.4 - y
    text(sl, 1.3, y, W - 2.6, avail, [[(q, 38.0, True, INK)]],
         align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, spacing=1.12)
    return sl


def numbers(prs, label, cards, note=None, note_title="Nota", source=None):
    """Row of big numbers in navy-bordered boxes (model's slide_numbers), shrinking the
    big number until it fits on one line, with an optional note under the row."""
    sl = frame(prs)
    y = _section(sl, label)
    if source:
        footnote(sl, source)
    n = len(cards)
    gap = 0.26
    cw = (W - MARGIN * 2 - (n - 1) * gap) / n
    bottom = H - BOT_H - (0.62 if source else 0.40)
    nh = note_h(W - MARGIN * 2, note, note_title) + 0.30 if note else 0.0
    ch = min(2.75, bottom - y - nh)
    for i, (big, top, sub) in enumerate(cards):
        x = MARGIN + i * (cw + gap)
        shape(sl, x, y, cw, ch, fill=WHITE, line=RULE, lw=1.0, kind=MSO_SHAPE.RECTANGLE)
        text(sl, x + 0.12, y + 0.22, cw - 0.24, 0.34, [[(top, 18.0, True, INK)]], align=PP_ALIGN.CENTER)
        pt = 54.0
        while wrapped_lines(big, cw - 0.30, pt, bold=True) > 1 and pt > 30:
            pt -= 2
        text(sl, x + 0.12, y + 0.62, cw - 0.24, 0.95, [[(big, pt, True, RULE)]],
             align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, spacing=0.90)
        text(sl, x + 0.15, y + ch - 0.92, cw - 0.30, 0.80, [[(sub, 16.0, False, MUTED)]],
             align=PP_ALIGN.CENTER, spacing=1.06)
    if note:
        note_box(sl, MARGIN, y + ch + 0.30, W - MARGIN * 2, note, title=note_title, pt=16.0)
    return sl


def grid(prs, label, rows_):
    """Six big numbers in two rows (model's studies_slide)."""
    sl = frame(prs)
    y = _section(sl, label)
    gap = 0.30
    cw = (W - MARGIN * 2 - 2 * gap) / 3
    ch = (H - BOT_H - 0.45 - y - gap) / 2
    for r, row in enumerate(rows_):
        for i, (big, lab) in enumerate(row):
            x, yy = MARGIN + i * (cw + gap), y + r * (ch + gap)
            shape(sl, x, yy, cw, ch, fill=WHITE, line=RULE, lw=1.25, kind=MSO_SHAPE.RECTANGLE)
            text(sl, x, yy + 0.10, cw, ch * 0.62, [[(big, 60.0 if len(big) < 5 else 50.0, True, RULE)]],
                 align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.BOTTOM)
            text(sl, x, yy + ch * 0.66, cw, ch * 0.30, [[(lab, 22.0, True, INK)]],
                 align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.TOP)
    return sl


def result(prs, outcome, effect, ci, verdict, col_a, col_b, rows_, note=None, note_title="Nota", source=None):
    """Model results slide: outcome left, big effect right, full-width rule, orange verdict;
    under it the two arms side by side (navy x orange), as in the model's patients slide."""
    sl = frame(prs)
    text(sl, MARGIN - 0.10, 0.84, 7.4, 0.62, [[(outcome, 30.0, True, INK)]], anchor=MSO_ANCHOR.BOTTOM)
    text(sl, W - MARGIN - 5.0, 0.80, 5.0, 0.66, [[(effect, 40.0, True, RULE), ("  " + ci, 24.0, True, INK)]],
         align=PP_ALIGN.RIGHT, anchor=MSO_ANCHOR.BOTTOM)
    shape(sl, MARGIN, 1.54, W - MARGIN * 2, 0.045, fill=RULE, kind=MSO_SHAPE.RECTANGLE)
    text(sl, W - MARGIN - 6.0, 1.64, 6.0, 0.34, [[(verdict, 18.0, True, ORANGE)]], align=PP_ALIGN.RIGHT)
    if source:
        footnote(sl, source)
    lx, lw = MARGIN, W - MARGIN * 2
    labw = lw * 0.46
    colw = (lw - labw) / 2
    y = 2.15
    text(sl, lx + labw, y, colw, 0.45, [[(col_a, 22.0, True, RULE)]], align=PP_ALIGN.CENTER)
    text(sl, lx + labw + colw, y, colw, 0.45, [[(col_b, 22.0, True, ORANGE)]], align=PP_ALIGN.CENTER)
    shape(sl, lx, y + 0.52, lw, 0.03, fill=RULE, kind=MSO_SHAPE.RECTANGLE)
    bottom = H - BOT_H - (0.62 if source else 0.40)
    if note:
        bottom -= note_h(lw, note, note_title, 16.0) + 0.22
    rh = min(0.78, (bottom - (y + 0.62)) / len(rows_))
    for i, (lab, a, b) in enumerate(rows_):
        yy = y + 0.62 + i * rh
        text(sl, lx, yy, labw - 0.2, rh, [[(lab, 20.0, True, INK)]], anchor=MSO_ANCHOR.MIDDLE)
        text(sl, lx + labw, yy, colw, rh, [[(a, 28.0, True, RULE)]], align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
        text(sl, lx + labw + colw, yy, colw, rh, [[(b, 28.0, True, ORANGE)]], align=PP_ALIGN.CENTER,
             anchor=MSO_ANCHOR.MIDDLE)
        if i < len(rows_) - 1:
            shape(sl, lx, yy + rh - 0.01, lw, 0.012, fill=HAIR, kind=MSO_SHAPE.RECTANGLE)
    if note:
        note_box(sl, MARGIN, y + 0.62 + len(rows_) * rh + 0.22, lw, note, title=note_title, pt=16.0)
    return sl


def closing(prs):
    sl = frame(prs, logo=False)
    text(sl, 0.90, 2.20, W - 1.8, 0.80, [[("Obrigado", 44.0, True, INK)]], align=PP_ALIGN.CENTER)
    shape(sl, (W - 3.2) / 2, 3.15, 3.2, 0.055, fill=RULE, kind=MSO_SHAPE.RECTANGLE)
    text(sl, 0.90, 3.45, W - 1.8, 0.45, [[(AUTORES, 24.0, True, ORANGE)]], align=PP_ALIGN.CENTER)
    text(sl, 0.90, 4.05, W - 1.8, 0.40, [[(INST, 18.0, False, INK)]], align=PP_ALIGN.CENTER)
    return sl


def build():
    prs = _deck()
    S = []

    S.append(cover(prs))
    S.append(numbers(prs, "Contexto", [
        ("~2", "Timoma", "casos por milhão de habitantes por ano (EUA)"),
        ("0,48", "Carcinoma tímico", "caso por milhão de habitantes por ano (EUA)"),
        ("R0", "Ressecção completa", "principal objetivo oncológico e um dos maiores fatores prognósticos"),
    ], note="desde 1992, a VATS e depois a RATS; no Japão, cerca de 30% das timectomias já por VATS; "
            "num centro chinês, a via minimamente invasiva na doença avançada passou de 7,1% para 66,2%.",
        note_title="Da esternotomia à robótica:",
        source="Riely et al., 2025; Fang et al., 2026; Yang et al., 2020; Agatsuma et al., 2017; Gu et al., 2023"))
    S.append(question(prs, "Pergunta",
                      "A via minimamente invasiva reduz o trauma da esternotomia. "
                      "Ela preserva a ressecção completa, a recorrência e a sobrevida?"))
    S.append(numbers(prs, "Métodos", [
        ("3", "Bases", "PubMed, Scopus e Web of Science, de 2015 a 19/11/2026"),
        ("3", "Comparações", "minimamente invasiva x aberta; RATS x aberta; RATS x VATS"),
        ("OCEBM", "Qualidade", "dois revisores independentes; nível de evidência OCEBM 2011"),
    ], note="metanálises, ensaios randomizados, registros multicêntricos ou nacionais; coortes de centro único "
            "só na doença localmente avançada (T3/T4 ou Masaoka-Koga ≥ III). Desfechos: R0, recorrência, "
            "sobrevida, sangramento, conversão, complicações, internação, mortalidade e custo.",
        note_title="Elegíveis:"))
    S.append(slide_figure_side(prs, "Seleção dos estudos", PRISMA, CROPS, [
        [("1.467", True), (" registros, ", False), ("712", True), (" triados", False)],
        [("50", True), (" lidos no texto completo", False)],
        [("Exclusão mais comum: ", False), ("população fora do escopo", True), (" (287)", False)],
        [("40 estudos incluídos", True)],
    ]))
    S.append(grid(prs, "Estudos incluídos", [
        [("12", "Metanálises"), ("24", "Registros"), ("4", "Coortes de centro único")],
        [("39.250", "Pacientes nos registros"), ("10", "Registros do NCDB"), ("0", "Ensaios randomizados")],
    ]))
    S.append(result(prs, "Ressecção completa (R0)", "OR 0,35", "(0,12–1,04)", "sem diferença: VATS x esternotomia",
                    "Minimamente invasiva", "Aberta", [
                        ("Metanálise, 3 estudos (Rusidanmu 2020)", "94,4%", "96,9%"),
                        ("ITMIG, pareado (Burt 2017)", "96%", "96%"),
                        ("KART, Masaoka I–II, pareado (Hwang 2022)", "97,35%", "97,35%"),
                        ("Masaoka III, pareado (Yang 2024)", "98,6%", "98,6%"),
                    ], note="R0 de 94,7% na VATS e 98,3% na RATS (ESTS, pareado); OR 1,65 (1,12–2,42) a favor da RATS "
                            "em 8 estudos (Shen 2026). Diferença ausente no NCDB pareado.",
                    note_title="RATS x VATS:"))
    S.append(numbers(prs, "Recorrência e sobrevida", [
        ("RR 0,58", "Recorrência", "3,6% x 8,5%; IC 95% 0,31–1,08; 7 estudos"),
        ("HR 0,61", "Sobrevida global", "IC 95% 0,43–0,85; 11 estudos"),
        ("HR 1,06", "Sobrevida livre de doença", "IC 95% 0,58–1,92; 4 estudos"),
    ], note="os autores classificaram a certeza como baixa e atribuíram o ganho de sobrevida à seleção de pacientes. "
            "No banco coreano, com seguimento médio acima de 11 anos, a sobrevida em 10 anos não diferiu.",
        note_title="Leitura crítica:", source="Minimamente invasiva x aberta: Falkson et al., 2023; Hwang et al., 2022"))
    S.append(numbers(prs, "Perioperatório: minimamente invasiva x aberta", [
        ("−109 mL", "Perda sanguínea", "IC 95% 62,47 a 155,55 mL a menos; 10 estudos"),
        ("RR 0,53", "Complicações", "12,0% x 20,9%; IC 95% 0,36–0,79; 13 estudos"),
        ("−2,86 dias", "Internação", "IC 95% 1,77 a 3,86 dias a menos; 11 estudos"),
    ], note="menor sangramento e internação mais curta em todas as metanálises; menos complicações em quatro delas; "
            "tempo operatório sem diferença consistente.",
        note_title="Achado mais reprodutível:", source="Falkson et al., 2023"))
    S.append(result(prs, "Robótica x via aberta", "RR 2,01", "(1,18–3,42)", "complicações maiores: aberta x RATS",
                    "Aberta", "RATS", [
                        ("Margem positiva", "13,1%", "16,9%"),
                        ("Complicações", "17,2%", "10,1%"),
                        ("Complicações maiores", "14,8%", "5,8%"),
                        ("Recorrência", "0,7%", "1,4%"),
                        ("Mortalidade em 90 dias", "0,7%", "0,8%"),
                    ], note="2,31 dias a menos na RATS (IC 95% 1,87–2,75).", note_title="Internação:",
                    source="Ahmed et al., 2025: metanálise só de estudos pareados por escore de propensão"))
    S.append(result(prs, "Robótica x videotoracoscopia", "OR 0,34", "(0,26–0,44)", "conversão: favorece a RATS",
                    "VATS", "RATS", [
                        ("Conversão, NCDB pareado (Kamel 2019)", "12%", "6%"),
                        ("Conversão, tumores > 8 cm (Sakowitz 2026)", "20%", "7%"),
                        ("R0, ESTS pareado (Patel 2024)", "94,7%", "98,3%"),
                        ("Complicações, China pareado (Huang 2025)", "14,53%", "9,17%"),
                        ("Sobrevida em 5 anos, NCDB (Kamel 2019)", "94%", "93%"),
                    ], note="maior na RATS: diferença de médias 0,45 (IC 95% 0,35–0,55); 8 estudos (Shen 2026).",
                    note_title="Custo hospitalar:"))
    S.append(slide_cards(prs, "Onde a incerteza é maior", [
        {"title": "Tumores grandes", "rows": [("Complicações, OR", "0,27", True), ("Recorrência, OR", "0,54", True),
                                              ("Mortalidade, HR (4–13,5 cm)", "0,88")],
         "foot": "Minimamente invasiva x aberta (Liang 2026; Manyak 2024)"},
        {"title": "Doença localmente avançada", "rows": [("Complicações", "5,6% x 23,6%", True),
                                                         ("Recorrência", "13,9% x 15,3%"),
                                                         ("Sobrevida em 5 anos", "98,6% x 95,3%")],
         "foot": "VATS subxifoide x esternotomia, Masaoka III pareado (Yang 2024)"},
        {"title": "Carcinoma tímico", "rows": [("Sobrevida em 5 anos", "78,6% x 54,6%"), ("p", "0,15"),
                                               ("Internação, mediana", "3 x 4,5 dias")],
         "foot": "Minimamente invasiva x aberta, NCDB pareado (Hurd 2022)"},
    ], note="o viés de seleção pesa mais aqui; a diretriz de Falkson et al. (2022) mantém a via aberta como padrão no estádio III.",
        lab_frac=0.50))
    S.append(slide_cards(prs, "Diretrizes e lacunas", [
        {"title": "Ontário (Falkson 2022)", "rows": [("Estádio I–II", "aberta ou minimamente invasiva", True),
                                                     ("Estádio III", "via aberta"), ("Certeza", "muito baixa")]},
        {"title": "NCCN (Riely 2025)", "rows": [("Estádio I–II", "minimamente invasiva só em centros especializados", True),
                                                ("Condição", "todos os objetivos oncológicos atingidos")]},
        {"title": "IASLC (Ardeshir-Larinani 2026)", "rows": [("Escolha", "experiência do cirurgião e do serviço", True),
                                                             ("Acima de 5 cm", "pode ser segura, sem limite superior")]},
    ], note="o único ensaio randomizado em andamento (RATS x VATS, estádios I e II) tem como desfecho primário a "
            "drenagem torácica total, e não a R0 nem a sobrevida (Wang et al., 2025).", lab_frac=0.36))
    S.append(slide_bullets(prs, "Limitações", [
        [("Só estudos observacionais", True), (": o pareamento não elimina a seleção de tumores menores e precoces", False)],
        [("Sobreposição de pacientes", True), (": dez registros do NCDB; síntese narrativa, sem metanálise própria", False)],
        [("Centros de alto volume", True), (": extrapolação limitada", False)],
        [("Seguimento curto", True), (" para um tumor indolente", False)],
    ]))
    S.append(slide_bullets(prs, "Conclusão", [
        [("Estádio inicial: ", False), ("R0, recorrência e sobrevida semelhantes", True),
         (", com menos sangramento, complicações e internação", False)],
        [("Robótica: ", False), ("menos conversão", True), (", sem ganho de sobrevida e com custo maior", False)],
        [("Tumores volumosos, doença avançada e carcinoma tímico: ", False), ("dados escassos", True)],
        [("Via minimamente invasiva em ", False), ("centros experientes", True),
         (", quando a R0 sem ruptura da cápsula pode ser garantida", False)],
    ]))
    S.append(closing(prs))

    notes = NOTES + ["(cerca de 10 segundos) Obrigado. Fico à disposição para perguntas."]
    assert len(notes) == len(S), (len(notes), len(S))
    for sl, t in zip(S, notes):
        sl.notes_slide.notes_text_frame.text = t
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    prs.save(OUT)
    print(OUT, len(S), "slides")


if __name__ == "__main__":
    build()
