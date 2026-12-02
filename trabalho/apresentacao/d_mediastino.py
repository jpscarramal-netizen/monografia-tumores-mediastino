"""
Oral (15 min) of the mediastinal-tumour systematic review, in JP's CNS 2026
mini-oral model (cns2026-posters/CNS2026_69802_DMVO_MiniOral_v4.pptx): white
slides, navy top band, section title with a short navy rule, a thin navy rule at
the bottom, bordered white boxes, effect estimate big on the right of the
results header with an orange verdict under it, navy x orange for the two arms.

Engine reused from cns2026-posters (cns_deck.py, cns_group.py, cns_base.py).
Numbers: saida/monografia_tumores_mediastino_v3.docx (JP's edited text, 02/12/2026).

Colour of the arms: in every comparison the FIRST route named is navy and the
second is orange (MIS x aberta, RATS x aberta, RATS x VATS), as IVT alone (navy)
x MT (orange) in the model.
"""
import os
import sys

ENGINE = r"C:\Users\joaop\Claude contexto\cns2026-posters"
sys.path.insert(0, ENGINE)

from pptx.util import Inches
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

from cns_base import text, autocrop, WHITE
from cns_group import shape, wrapped_lines
import cns_deck
from cns_deck import (_deck, _section, W, H, MARGIN, BOT_H, INK, RULE, MUTED, HAIR,
                      T_TITLE, slide_bullets, slide_numbers, slide_figure_side, slide_cards,
                      slide_steps, footnote, note_box)

ORANGE = RGBColor(0xF8, 0x98, 0x00)

# the model's band carries the CNS logo; this is not a CNS talk, so the band stays
# empty (the presenter drops the congress logo in) - patched for the engine too
_frame_engine = cns_deck._frame


def _frame(prs, logo=False):
    return _frame_engine(prs, logo=False)


cns_deck._frame = _frame
_note_engine = cns_deck.note_box


def _note_pt(sl, x, y, w, body, title="Nota", pt=15.0):
    return _note_engine(sl, x, y, w, body, title=title, pt=pt)


cns_deck.note_box = _note_pt
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PRISMA = os.path.join(ROOT, "trabalho", "figuras", "figura1_prisma.png")
CROPS = os.path.join(os.environ.get("TEMP", "."), "mediastino_deck_crops")
OUT = os.path.join(ROOT, "saida", "apresentacao", "apresentacao_congresso_modelo_CNS.pptx")
os.makedirs(CROPS, exist_ok=True)


def notes(sl, t):
    sl.notes_slide.notes_text_frame.text = t


# ------------------------------------------------------------------ primitives
def head(sl, outcome, effect, ci, verdict, title=None):
    """Results header of the model: outcome left, estimate big on the right,
    navy rule across, orange verdict under the rule. Returns the content y."""
    dy, big, sub = 0.0, 40.0, 30.0
    if title:
        dy = _section(sl, title) - 0.86 - 0.18
        big, sub = 34.0, 24.0
    text(sl, MARGIN - 0.10, 0.84 + dy, 7.6, 0.62, [[(outcome, sub, True, INK)]],
         anchor=MSO_ANCHOR.BOTTOM)
    text(sl, W - MARGIN - 5.0, 0.80 + dy, 5.0, 0.66,
         [[(effect, big, True, RULE), ("  " + ci, 22.0 if title else 24.0, True, INK)]],
         align=PP_ALIGN.RIGHT, anchor=MSO_ANCHOR.BOTTOM)
    shape(sl, MARGIN, 1.54 + dy, W - MARGIN * 2, 0.030 if title else 0.045, fill=RULE,
          kind=MSO_SHAPE.RECTANGLE)
    text(sl, W - MARGIN - 6.0, 1.62 + dy, 6.0, 0.34, [[(verdict, 18.0, True, ORANGE)]],
         align=PP_ALIGN.RIGHT)
    return 2.10 + dy


def arms_table(sl, x, y, w, bottom, arm_a, arm_b, rows, labw=None, val_pt=26.0, foot=None):
    """Label + two arms, as the 'Patients and occlusion site' table of the model.
    rows: (label, a, b) - b None spans both columns (single figure)."""
    labw = labw or w * 0.44
    colw = (w - labw) / 2
    text(sl, x + labw, y, colw, 0.45, [[(arm_a, 21.0, True, RULE)]], align=PP_ALIGN.CENTER)
    text(sl, x + labw + colw, y, colw, 0.45, [[(arm_b, 21.0, True, ORANGE)]], align=PP_ALIGN.CENTER)
    shape(sl, x, y + 0.52, w, 0.03, fill=RULE, kind=MSO_SHAPE.RECTANGLE)
    if foot:
        bottom -= 0.36
        text(sl, x, bottom + 0.06, w, 0.28, [[(foot, 13.0, False, MUTED)]])
    rh = (bottom - (y + 0.62)) / len(rows)
    for i, (lab, a, b) in enumerate(rows):
        yy = y + 0.62 + i * rh
        n = wrapped_lines(lab, labw - 0.1, 19.0, bold=True)
        text(sl, x, yy, labw - 0.1, rh, [[(lab, 19.0 if n < 3 else 17.0, True, INK)]],
             anchor=MSO_ANCHOR.MIDDLE, spacing=1.04)
        if b is None:
            text(sl, x + labw, yy, colw * 2, rh, [[(a, val_pt - 2, True, RULE)]],
                 align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
        else:
            text(sl, x + labw, yy, colw, rh, [[(a, val_pt, True, RULE)]], align=PP_ALIGN.CENTER,
                 anchor=MSO_ANCHOR.MIDDLE)
            text(sl, x + labw + colw, yy, colw, rh, [[(b, val_pt, True, ORANGE)]],
                 align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
        if i < len(rows) - 1:
            shape(sl, x, yy + rh - 0.01, w, 0.012, fill=HAIR, kind=MSO_SHAPE.RECTANGLE)


def hbars(sl, x, y, w, bottom, title, sub, items, arms, vmax, unit="%", dec=1):
    """Paired horizontal bars, as 'Occlusion site' in the model. items: (label, a, b)."""
    text(sl, x, y, w, 0.45, [[(title, 21.0, True, INK), ("   " + sub, 14.0, False, MUTED)]])
    shape(sl, x, y + 0.52, w, 0.03, fill=RULE, kind=MSO_SHAPE.RECTANGLE)
    top = y + 0.72
    blk = (bottom - 0.55 - top) / len(items)
    bh = min(0.40, (blk - 0.62) / 2)
    barmax = w - 1.35
    for i, (lab, a, b) in enumerate(items):
        yy = top + i * blk
        text(sl, x, yy, w, 0.36, [[(lab, 16.0 if len(items) > 3 else 18.0, True, INK)]])
        for j, (v, col) in enumerate(((a, RULE), (b, ORANGE))):
            by = yy + 0.42 + j * (bh + 0.06)
            shape(sl, x, by, max(0.05, barmax * v / vmax), bh, fill=col, kind=MSO_SHAPE.RECTANGLE)
            s = (f"{v:.{dec}f}" if dec else f"{v:.0f}").replace(".", ",") + unit
            text(sl, x + barmax * v / vmax + 0.10, by - 0.04, 1.3, bh + 0.08,
                 [[(s, 20.0 if bh > 0.25 else 16.0, True, col)]], anchor=MSO_ANCHOR.MIDDLE)
    ly = bottom - 0.42
    for j, (lab, col) in enumerate(zip(arms, (RULE, ORANGE))):
        xx = x + j * 2.6
        shape(sl, xx, ly + 0.06, 0.28, 0.22, fill=col, kind=MSO_SHAPE.RECTANGLE)
        text(sl, xx + 0.36, ly, 2.2, 0.34, [[(lab, 15.0, True, INK)]], anchor=MSO_ANCHOR.MIDDLE)


def boxes(sl, y, grid, bottom=None):
    """Big-number boxes in rows, as 'Included studies' in the model."""
    bottom = bottom or H - BOT_H - 0.45
    gap = 0.30
    nr = len(grid)
    ch = (bottom - y - gap * (nr - 1)) / nr
    for r, row in enumerate(grid):
        n = len(row)
        cw = (W - MARGIN * 2 - (n - 1) * gap) / n
        for i, (big, lab) in enumerate(row):
            xx, yy = MARGIN + i * (cw + gap), y + r * (ch + gap)
            shape(sl, xx, yy, cw, ch, fill=None, line=RULE, lw=1.25, kind=MSO_SHAPE.RECTANGLE)
            text(sl, xx, yy + 0.08, cw, ch * 0.60, [[(big, 54.0 if len(big) < 5 else 44.0, True, RULE)]],
                 align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.BOTTOM)
            text(sl, xx + 0.15, yy + ch * 0.64, cw - 0.3, ch * 0.34, [[(lab, 20.0, True, INK)]],
                 align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.TOP, spacing=1.04)


# ------------------------------------------------------------------ slides
def cover(prs):
    sl = _frame(prs, logo=False)
    # the model puts the congress logo here; a navy box marks where it goes
    lw, lh = 3.9, 0.95
    shape(sl, (W - lw) / 2, 0.90, lw, lh, fill=RULE, kind=MSO_SHAPE.RECTANGLE)
    text(sl, (W - lw) / 2, 0.90, lw, lh, [[("[logo do congresso]", 16.0, True, WHITE)]],
         align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
    text(sl, 0, 1.96, W, 0.30, [[("[Congresso · resumo nº]", 18.0, True, INK)]], align=PP_ALIGN.CENTER)
    title = "Tratamento cirúrgico dos tumores do mediastino anterior: via aberta, videotoracoscópica ou robótica?"
    pt = T_TITLE - 2
    n = wrapped_lines(title, W - 1.8, pt, bold=True)
    th = n * pt / 72.0 * 1.34
    text(sl, 0.90, 2.46, W - 1.8, th, [[(title, pt, True, INK)]], align=PP_ALIGN.CENTER, spacing=1.06)
    y = 2.46 + th + 0.30
    shape(sl, (W - 3.2) / 2, y, 3.2, 0.055, fill=RULE, kind=MSO_SHAPE.RECTANGLE)
    text(sl, 0.90, y + 0.26, W - 1.8, 0.34, [[("Revisão sistemática", 20.0, True, INK)]],
         align=PP_ALIGN.CENTER)
    text(sl, 0.90, y + 0.76, W - 1.8, 0.50,
         [[("[Apresentador]¹", 16.0, True, ORANGE), (", [demais autores]¹", 16.0, False, INK)]],
         align=PP_ALIGN.CENTER)
    text(sl, 0.90, y + 1.30, W - 1.8, 0.36,
         [[("¹Escola de Medicina, Universidade Federal de Ouro Preto (UFOP), Ouro Preto, Brasil", 12.0, False, INK)]],
         align=PP_ALIGN.CENTER)
    notes(sl, "Bom dia a todos. Vou apresentar nossa revisão sistemática sobre o tratamento cirúrgico dos "
              "tumores do mediastino anterior, com uma pergunta prática: operar esses pacientes por via aberta, "
              "por videotoracoscopia ou por cirurgia robótica. Reunimos 40 estudos comparativos publicados de "
              "2016 a 2026. (cerca de 20 segundos)")


def question(prs, label, q, note_text):
    sl = _frame(prs)
    y = _section(sl, label)
    text(sl, 1.3, y, W - 2.6, H - BOT_H - 0.4 - y, [[(q, 36.0, True, INK)]],
         align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, spacing=1.12)
    notes(sl, note_text)


def build():
    prs = _deck()
    cover(prs)

    # ---- Introdução
    sl = slide_numbers(prs, "Introdução", [
        ("≈ 2", "Timoma", "casos por milhão por ano (EUA)"),
        ("0,48", "Carcinoma tímico", "caso por milhão por ano (EUA)"),
        ("R0", "Ressecção completa", "principal objetivo oncológico e fator prognóstico"),
    ], lead="Os tumores epiteliais tímicos são as neoplasias mais frequentes do mediastino anterior; "
            "a via clássica é a esternotomia mediana",
        source="Ruffini et al., 2023; Riely et al., 2025 (NCCN); Fang et al., 2026; Agatsuma et al., 2017")
    notes(sl, "Os tumores epiteliais tímicos são as neoplasias mais frequentes do mediastino anterior, mas são "
              "raros: nos Estados Unidos, cerca de dois casos por milhão de habitantes por ano para o timoma e "
              "menos de meio caso por milhão para o carcinoma tímico. O tratamento é essencialmente cirúrgico, e "
              "o ponto central é a ressecção completa, a R0, obtida por timectomia total: ela é o principal "
              "objetivo oncológico e um dos fatores prognósticos mais fortes. Tradicionalmente, essa ressecção é "
              "feita por esternotomia mediana. (cerca de 45 segundos)")

    sl = _frame(prs)
    y = _section(sl, "Introdução")
    boxes(sl, y, [[("1992", "Primeira timectomia por VATS para timoma"),
                   ("≈ 30%", "das timectomias no Japão por VATS"),
                   ("7,1% → 66,2%", "via minimamente invasiva na doença avançada, em um centro chinês")]],
          bottom=H - BOT_H - 0.95)
    footnote(sl, "Yang et al., 2020; Agatsuma et al., 2017; Gu et al., 2023; Shen et al., 2026")
    notes(sl, "Desde o primeiro relato de timectomia videotoracoscópica para timoma, em 1992, a via minimamente "
              "invasiva evoluiu. A videotoracoscopia se diversificou em acessos intercostal lateral e subxifoide, "
              "e a plataforma robótica acrescentou visão tridimensional, filtro de tremor e instrumentos "
              "articulados. A adoção foi rápida: no Japão, cerca de 30% das timectomias já eram feitas por VATS, e "
              "em um centro chinês o uso da via minimamente invasiva em tumores localmente avançados passou de 7% "
              "para 66% em pouco mais de uma década. A prática mudou mais rápido que a evidência. (cerca de 45 segundos)")

    question(prs, "Introdução",
             "Menos trauma, sangramento e complicações. Mas a via minimamente invasiva preserva a ressecção "
             "completa, a recorrência e a sobrevida?",
             "Daí vem a pergunta. A expectativa é que a via minimamente invasiva, ao poupar o esterno, reduza o "
             "sangramento e as complicações e acelere a recuperação. O receio é de ressecção incompleta e de implante "
             "tumoral, com mais recorrência e menor sobrevida, e, no caso da robótica, de um custo maior. Os dados "
             "comparativos são quase todos observacionais, e as diretrizes discordam: o NCCN admite a via "
             "minimamente invasiva no estádio I a II apenas em centros especializados, enquanto a diretriz de "
             "Ontário a considera padrão nesses estádios e mantém a via aberta no estádio III. (cerca de 45 segundos)")

    # ---- Métodos
    sl = slide_numbers(prs, "Métodos", [
        ("3", "Bases", "PubMed, Scopus e Web of Science, 2015 a 19/11/2026"),
        ("40", "Estudos", "metanálises, registros e coortes de doença avançada"),
        ("PRISMA", "Síntese narrativa", "por desfecho e por comparação"),
    ], lead="Ressecção minimamente invasiva (VATS ou RATS) x aberta, e RATS x VATS, em adultos com tumor do "
            "mediastino anterior",
        source="Unicêntricos só em T3 a T4 ou Masaoka-Koga III ou mais; dois revisores independentes; OCEBM 2011")
    notes(sl, "Nosso objetivo foi avaliar se a via de acesso influencia a ressecção completa, os desfechos "
              "perioperatórios, a recorrência e a sobrevida. Comparamos a ressecção minimamente invasiva, por VATS "
              "ou RATS, com a aberta, e também RATS com VATS. Buscamos no PubMed, no Scopus e no Web of Science, "
              "de 2015 a novembro de 2026, seguindo o PRISMA 2020. Para privilegiar a melhor evidência, incluímos "
              "metanálises, ensaios randomizados e registros multicêntricos ou nacionais; séries de um só centro "
              "entraram apenas na doença localmente avançada. Dois revisores extraíram os dados, cada número foi "
              "conferido no texto completo, e o nível de evidência foi classificado pela escala de Oxford. "
              "(cerca de 55 segundos)")

    sl = slide_figure_side(prs, "Seleção dos estudos", PRISMA, CROPS, [
        [("1.467", True), (" registros, ", False), ("712", True), (" triados", False)],
        [("50", True), (" textos completos avaliados", False)],
        [("Exclusão mais comum: ", False), ("população mista", True), (", sem resultado separado para tumor (10)", False)],
        [("40 estudos", True), (" incluídos", False)],
    ])
    notes(sl, "A busca identificou 1.467 registros nas três bases. Depois de removidas 755 duplicatas, triamos 712 "
              "por título e resumo. Cinquenta artigos foram lidos no texto completo, e 10 foram excluídos porque "
              "misturavam pacientes sem tumor, como miastenia sem timoma, ou tumores de outros compartimentos, sem "
              "separar os resultados. Ao final, 40 estudos foram incluídos. (cerca de 30 segundos)")

    sl = _frame(prs)
    y = _section(sl, "Estudos incluídos")
    boxes(sl, y, [[("12", "Metanálises"), ("24", "Registros multicêntricos ou nacionais"),
                   ("4", "Coortes de doença localmente avançada")],
                  [("0", "Ensaios randomizados"), ("10", "Registros do mesmo banco (NCDB)"),
                   ("Nível 3", "Todos os estudos (OCEBM 2011)")]])
    notes(sl, "Os 40 estudos foram publicados entre 2016 e 2026: 12 metanálises, 24 registros multicêntricos ou "
              "nacionais e 4 coortes de um só centro em doença localmente avançada. Nenhum ensaio randomizado "
              "preencheu os critérios, e todos ficaram no nível 3 de evidência. Os registros somaram mais de 39 mil "
              "pacientes, mas dez deles vieram do mesmo banco americano, o NCDB, em períodos que se sobrepõem, então "
              "muitos pacientes se repetem. Por isso a síntese foi narrativa, sem metanálise própria. "
              "(cerca de 40 segundos)")

    # ---- Resultados: R0, MIS x aberta
    sl = _frame(prs)
    y = head(sl, "Ressecção completa (R0)", "96% x 96%", "ITMIG, pareado", "sem diferença entre as vias")
    hbars(sl, MARGIN, y, 6.4, H - BOT_H - 0.40, "R0", "minimamente invasiva x aberta", [
        ("Metanálise, 3 estudos (Rusidanmu 2020)", 94.4, 96.9),
        ("ITMIG pareado, 266 x 266 (Burt 2017)", 96.0, 96.0),
        ("KART pareado, Masaoka I a II (Hwang 2022)", 97.35, 97.35),
        ("Masaoka III pareado (Yang 2024)", 98.6, 98.6)],
        ("Minimamente invasiva", "Aberta"), vmax=125, dec=1)
    rx = MARGIN + 6.9
    arms_table(sl, rx, y, W - MARGIN - rx, H - BOT_H - 0.40, "MI", "Aberta", [
        ("Margem +, timomas de 4 a 13,5 cm (NCDB), p = 0,167", "28,3%", "23,2%"),
        ("Margem +, carcinoma tímico (NCDB)", "p = 0,39", None),
        ("OR para R0, metanálise de 3 estudos", "0,35 (0,12 a 1,04)", None)],
        labw=2.6, val_pt=24.0, foot="Manyak et al., 2024; Rusidanmu et al., 2020")
    notes(sl, "Começo pela ressecção completa, o desfecho que mais importa. Na comparação entre via minimamente "
              "invasiva e aberta, as taxas de R0 foram praticamente iguais: 96% nos dois grupos pareados do registro "
              "internacional do ITMIG, 97% nos dois grupos do banco coreano e quase 99% nas duas vias em estádio "
              "Masaoka III. No ITMIG, a vantagem bruta da via minimamente invasiva desapareceu após o pareamento: a R0 "
              "dependeu do estádio e da extensão da timectomia, não da via. Nos timomas grandes do NCDB, a margem "
              "positiva também não diferiu. (cerca de 50 segundos)")

    # ---- R0 com robótica
    sl = _frame(prs)
    y = head(sl, "R0 com a robótica", "OR 1,65", "(1,12–2,42)", "RATS x VATS: favorece a RATS")
    arms_table(sl, MARGIN, y, W - MARGIN * 2, H - BOT_H - 0.40, "RATS", "Comparador", [
        ("RATS x VATS, metanálise de 8 estudos e 2.198 pacientes (Shen 2026)", "OR 1,65 (1,12 a 2,42)", None),
        ("RATS x VATS, R0 no banco da ESTS pareado (Patel 2024)", "98,3%", "94,7%"),
        ("RATS x aberta, margem positiva em 5 estudos pareados (Ahmed 2025)", "16,9%", "13,1%"),
        ("RATS x aberta, diferença de risco", "0,01 (−0,04 a 0,05)", None)],
        labw=6.6, val_pt=26.0, foot="Comparador: VATS nas duas primeiras linhas; via aberta nas duas últimas")
    notes(sl, "Entre as técnicas minimamente invasivas, a robótica teve maior chance de R0 que a videotoracoscopia "
              "na metanálise mais ampla, com OR de 1,65, e no banco europeu da ESTS, 98% contra 95%. Mas essa "
              "diferença desapareceu na análise pareada do NCDB. Contra a via aberta, a robótica não diferiu na "
              "margem, na metanálise que só incluiu estudos pareados. (cerca de 35 segundos)")

    # ---- Recorrência e sobrevida
    sl = _frame(prs)
    y = head(sl, "Recorrência e sobrevida", "RR 0,58", "(0,31–1,08)", "recorrência: sem diferença")
    arms_table(sl, MARGIN, y, W - MARGIN * 2, H - BOT_H - 1.45, "MI", "Aberta", [
        ("Recorrência, 7 estudos (Falkson 2023)", "3,6%", "8,5%"),
        ("Recorrência, timomas grandes, 3 estudos (Liang 2026)", "OR 0,54 (0,35 a 0,84)", None),
        ("Sobrevida livre de doença, 4 estudos (Falkson 2023)", "HR 1,06 (0,58 a 1,92)", None),
        ("Sobrevida global, 11 estudos (Falkson 2023)", "HR 0,61 (0,43 a 0,85)", None)],
        labw=6.6, val_pt=24.0)
    note_box(sl, MARGIN, H - BOT_H - 1.25, W - MARGIN * 2,
             "Menor risco de óbito sem menor recorrência: os autores atribuíram o efeito à seleção de pacientes "
             "(certeza baixa). No banco coreano, com mais de 11 anos de seguimento, a sobrevida em 10 anos não diferiu.",
             title="Ressalva")
    notes(sl, "Na recorrência e na sobrevida, nenhum estudo mostrou prejuízo com a via minimamente invasiva. Na "
              "metanálise que embasou a diretriz de Ontário, a recorrência foi de 3,6% contra 8,5%, sem diferença "
              "significativa, e a sobrevida livre de doença foi igual. Essa mesma metanálise encontrou risco de "
              "óbito cerca de 40% menor com a via minimamente invasiva. Mas cuidado: um ganho de sobrevida sem "
              "menor recorrência não tem mecanismo plausível em um tumor indolente, e os próprios autores atribuíram "
              "o efeito à seleção de pacientes. No banco coreano, com mais de 11 anos de seguimento, a sobrevida em "
              "10 anos não diferiu, e o receio de implante pleural não se confirmou. (cerca de 55 segundos)")

    # ---- Perioperatório
    sl = _frame(prs)
    y = head(sl, "Complicações pós-operatórias", "RR 0,53", "(0,36–0,79)", "favorece a minimamente invasiva")
    hbars(sl, MARGIN, y, 6.4, H - BOT_H - 0.40, "Complicações", "minimamente invasiva x aberta", [
        ("Metanálise, 13 estudos (Falkson 2023)", 12.0, 20.9),
        ("Masaoka III pareado (Yang 2024), p = 0,005", 5.6, 23.6)],
        ("Minimamente invasiva", "Aberta"), vmax=32, dec=1)
    rx = MARGIN + 6.9
    arms_table(sl, rx, y, W - MARGIN - rx, H - BOT_H - 0.40, "MI", "Aberta", [
        ("Perda sanguínea, 10 estudos", "−109 mL", None),
        ("Internação, 11 estudos", "−2,86 dias", None),
        ("Complicações, timomas grandes", "OR 0,27", None)],
        labw=2.6, val_pt=26.0, foot="Falkson et al., 2023; Liang et al., 2026")
    notes(sl, "Os benefícios perioperatórios foram os achados mais reprodutíveis. Na metanálise de Falkson, a via "
              "minimamente invasiva teve cerca de 109 mililitros a menos de perda sanguínea, quase três dias a menos "
              "de internação e complicações de 12% contra 21%. A menor perda sanguínea e a internação mais curta "
              "apareceram em todas as metanálises que compararam as duas vias. O padrão se manteve nos timomas grandes "
              "e até em estádio Masaoka III, em que a VATS subxifoide reduziu as complicações a cerca de um quarto. O "
              "mecanismo é a preservação do esterno. O tempo operatório não diferiu de forma consistente. "
              "(cerca de 50 segundos)")

    # ---- RATS x aberta
    sl = _frame(prs)
    y = head(sl, "RATS x via aberta", "RR 2,01", "(1,18–3,42)", "complicações maiores: favorece a RATS")
    arms_table(sl, MARGIN, y, W - MARGIN * 2, H - BOT_H - 0.40, "RATS", "Aberta", [
        ("Margem positiva", "16,9%", "13,1%"),
        ("Complicações maiores", "5,8%", "14,8%"),
        ("Internação", "2,31 dias menor", None),
        ("Mortalidade em 90 dias", "0,8%", "0,7%"),
        ("Sobrevida em 5 anos, NCDB pareado (p = 0,094)", "91%", "80%")],
        labw=6.0, val_pt=28.0, foot="Metanálise de estudos pareados (Ahmed et al., 2025); sobrevida: Kamel et al., 2019. "
                                    "RR da via aberta em relação à RATS")
    notes(sl, "Agora a robótica contra a via aberta. A melhor evidência é uma metanálise que só incluiu estudos "
              "pareados por escore de propensão. A margem positiva não diferiu. As complicações maiores foram de "
              "cerca de 6% na robótica contra 15% na via aberta, e a internação foi pouco mais de dois dias mais "
              "curta. A mortalidade em 90 dias ficou abaixo de 1% nas duas vias, e a sobrevida em 5 anos no NCDB "
              "pareado não diferiu de forma significativa. A robótica repete o ganho perioperatório, sem ganho "
              "oncológico demonstrado. (cerca de 45 segundos)")

    # ---- RATS x VATS
    sl = _frame(prs)
    y = head(sl, "RATS x VATS", "OR 0,34", "(0,26–0,44)", "conversão: favorece a RATS")
    hbars(sl, MARGIN, y, 6.4, H - BOT_H - 0.40, "Conversão", "RATS x VATS", [
        ("NCDB pareado (Kamel 2019), p = 0,031", 6, 12),
        ("Tumores > 8 cm (Sakowitz 2026), p = 0,001", 7, 20)],
        ("RATS", "VATS"), vmax=26, dec=0)
    rx = MARGIN + 6.9
    arms_table(sl, rx, y, W - MARGIN - rx, H - BOT_H - 0.40, "RATS", "VATS", [
        ("Custo hospitalar (I² = 98%)", "maior", None),
        ("Perda sanguínea", "−6,5 mL", None),
        ("Sobrevida em 5 anos", "93%", "94%"),
        ("Complicações, OR", "0,53 x 0,89", None)],
        labw=2.6, val_pt=24.0, foot="Shen et al., 2026; Kamel et al., 2019; Yu et al., 2026")
    notes(sl, "Entre as duas técnicas minimamente invasivas, o achado mais consistente foi a menor conversão com a "
              "robótica: chance cerca de três vezes menor na metanálise mais ampla, com quase 4 mil pacientes. No "
              "NCDB pareado, a conversão caiu de 12% para 6%, e a vantagem cresceu com o tamanho do tumor: acima de "
              "8 centímetros, 20% na VATS contra 7% na RATS. Por outro lado, a redução do sangramento foi de poucos "
              "mililitros, as complicações divergiram entre as duas metanálises, a sobrevida não diferiu e o custo "
              "hospitalar foi maior. (cerca de 45 segundos)")

    # ---- Subgrupos
    sl = slide_cards(prs, "Onde a incerteza se concentra", [
        {"title": "Tumores grandes", "rows": [("Complicações", "OR 0,27 na metanálise", True),
                                              ("R0 e sobrevida", "sem perda nos registros ≥ 4 a 5 cm"),
                                              ("TNM 9ª edição", "T1a x T1b em 5 cm")]},
        {"title": "Doença avançada", "highlight": True,
         "rows": [("Complicações", "5,6% x 23,6%", True), ("Recorrência", "13,9% x 15,3%"),
                  ("Conversão", "até 13,8%")]},
        {"title": "Carcinoma tímico", "rows": [("Evidência", "3 registros pequenos"),
                                               ("Sobrevida 5 anos", "78,6% x 54,6% (p = 0,15)"),
                                               ("Conclusão", "insuficiente", True)]},
    ], source="Liang et al., 2026; Manyak et al., 2024; Ruffini et al., 2023; Yang et al., 2024; Gu et al., 2023; Hurd et al., 2022",
        note="Na doença avançada, a seleção pesa: a diretriz de Ontário mantém a via aberta como padrão no estádio III.")
    notes(sl, "Três cenários concentram a incerteza. Nos tumores grandes, a via minimamente invasiva teve menos "
              "complicações, e os registros de tumores de 4 ou 5 centímetros ou mais não mostraram perda de R0 nem de "
              "sobrevida; a nona edição do TNM passou a separar os tumores justamente em 5 centímetros. Na doença "
              "localmente avançada, a VATS subxifoide reduziu as complicações a um quarto, com recorrência semelhante, "
              "mas a conversão chega a 14% e cai com a curva de aprendizado, e a seleção de pacientes pesa muito. No "
              "carcinoma tímico, há apenas três registros pequenos, número insuficiente para recomendar. "
              "(cerca de 50 segundos)")

    # ---- Diretrizes
    sl = slide_cards(prs, "Diretrizes", [
        {"title": "Ontário (Falkson 2022)", "rows": [("Estádio I a II", "aberta ou MI, igualmente padrão"),
                                                     ("Estádio III", "aberta", True),
                                                     ("Certeza", "muito baixa")]},
        {"title": "NCCN 2025", "rows": [("Estádio I a II", "MI só em centros especializados", True),
                                        ("Condição", "objetivos oncológicos atingíveis")]},
        {"title": "IASLC 2026", "rows": [("Escolha", "experiência do cirurgião e do serviço", True),
                                         ("Tamanho", "sem limite superior padronizado")]},
    ], source="Falkson et al., 2022; Riely et al., 2025; Ardeshir-Larinani et al., 2026; Wang et al., 2025",
        note="O primeiro ensaio randomizado RATS x VATS (estádio I a II) tem como desfecho primário a drenagem "
             "torácica, e não a R0 nem a sobrevida.")
    notes(sl, "As diretrizes refletem esse cenário. Ontário considera as duas vias igualmente padrão nos estádios I e "
              "II, com certeza muito baixa, e mantém a via aberta no estádio III. O NCCN é mais restritivo e exige "
              "centro especializado. A IASLC deixa a escolha para a experiência do cirurgião e do serviço, sem limite "
              "de tamanho definido. O primeiro ensaio randomizado entre robótica e videotoracoscopia está em "
              "andamento, mas o desfecho primário é a drenagem torácica, não a ressecção completa nem a sobrevida. "
              "(cerca de 40 segundos)")

    # ---- Limitações
    sl = slide_steps(prs, "Limitações", [
        ("Estudos observacionais", "O pareamento não elimina o viés de seleção: tumores menores e iniciais vão para a via minimamente invasiva"),
        ("Pacientes repetidos", "Dez registros do NCDB em períodos coincidentes e metanálises com estudos em comum"),
        ("Centros de alto volume", "Extrapolação limitada; seguimento curto para um tumor que recidiva após uma década"),
    ])
    notes(sl, "Nosso trabalho tem limitações. Primeiro, todos os estudos foram observacionais e retrospectivos: mesmo "
              "com pareamento, persiste o viés de seleção, porque tumores menores e mais iniciais tendem a ser "
              "operados por via minimamente invasiva. Segundo, houve sobreposição de pacientes: dez registros usaram o "
              "NCDB em períodos coincidentes, e as metanálises compartilham estudos, o que nos impediu de fazer uma "
              "metanálise própria. Terceiro, a maior parte dos dados vem de centros de alto volume, e o seguimento é "
              "curto para um tumor que pode recidivar mais de uma década depois. (cerca de 40 segundos)")

    # ---- Conclusão
    sl = slide_bullets(prs, "Conclusão", [
        [("Estádio inicial: ", False), ("R0, recorrência e sobrevida semelhantes", True),
         (", com menos sangramento, complicações e internação", False)],
        [("Robótica: ", False), ("menos conversão", True), (", sem ganho de sobrevida e com custo maior", False)],
        [("Tumores volumosos, doença avançada e carcinoma: ", False), ("dados escassos", True)],
        [("Opção razoável em ", False), ("centros experientes", True), (", se a R0 estiver garantida", False)],
    ])
    notes(sl, "Para concluir. No estádio inicial, a via minimamente invasiva alcança ressecção completa, recorrência e "
              "sobrevida semelhantes às da via aberta, com menos sangramento, menos complicações e internação mais "
              "curta. A robótica reduz a conversão em relação à videotoracoscopia, sobretudo nos tumores maiores, mas "
              "sem ganho de sobrevida demonstrado e com custo maior. Nos tumores volumosos, na doença avançada e no "
              "carcinoma tímico, os dados ainda são escassos. Na prática, a via minimamente invasiva é uma opção "
              "razoável no estádio inicial, em centros com experiência, desde que a ressecção completa sem ruptura da "
              "cápsula possa ser garantida. (cerca de 40 segundos)")

    # ---- Obrigado (as the model: photo circle left, name in orange right)
    sl = _frame(prs, logo=False)
    d = 3.4
    shape(sl, 1.45, 1.35, d, d, fill=None, line=RULE, lw=3.0, kind=MSO_SHAPE.OVAL)
    text(sl, 1.45, 1.35, d, d, [[("[foto do apresentador]", 16.0, False, MUTED)]],
         align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
    x0 = 6.0
    shape(sl, x0, 1.45, 2.6, 0.62, fill=RULE, kind=MSO_SHAPE.RECTANGLE)
    text(sl, x0, 1.45, 2.6, 0.62, [[("[logo]", 14.0, True, WHITE)]], align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
    text(sl, x0, 2.25, 6.5, 0.80, [[("Obrigado", 40.0, True, INK)]])
    shape(sl, x0, 3.12, 2.2, 0.055, fill=RULE, kind=MSO_SHAPE.RECTANGLE)
    text(sl, x0, 3.35, 6.5, 0.50, [[("[Nome do apresentador]", 24.0, True, ORANGE)]])
    text(sl, x0, 3.90, 6.5, 0.40, [[("Escola de Medicina · Universidade Federal de Ouro Preto", 16.0, False, INK)]])
    text(sl, x0, 4.55, 6.5, 0.40, [[("[e-mail]", 18.0, True, RULE)]])
    notes(sl, "Obrigado. Fico à disposição para perguntas.")

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    prs.save(OUT)
    return OUT


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    print(build())
