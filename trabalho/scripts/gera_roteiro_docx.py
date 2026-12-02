# -*- coding: utf-8 -*-
"""Speaker script (.docx) for the oral presentation in JP's CNS model.

One block per slide: slide image, title, time, and the speech (the slide notes).
Usage: python -I trabalho/scripts/gera_roteiro_docx.py <deck.pdf exported by PowerPoint>
"""
import os
import re
import sys
import tempfile

import pymupdf
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt, RGBColor
from pptx import Presentation

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DECK = os.path.join(ROOT, "saida", "apresentacao", "apresentacao_congresso_mediastino_modelo_CNS.pptx")
OUT = os.path.join(ROOT, "saida", "apresentacao", "roteiro_apresentacao_mediastino.docx")
NAVY = RGBColor(0x19, 0x1D, 0x63)
ORANGE = RGBColor(0xF8, 0x98, 0x00)
GRAY = RGBColor(0x55, 0x55, 0x55)

TITULOS = ["Capa", "Contexto", "Pergunta", "Métodos", "Seleção dos estudos", "Estudos incluídos",
           "Ressecção completa (R0)", "Recorrência e sobrevida", "Perioperatório: minimamente invasiva x aberta",
           "Robótica x via aberta", "Robótica x videotoracoscopia", "Onde a incerteza é maior",
           "Diretrizes e lacunas", "Limitações", "Conclusão", "Obrigado"]


def seconds(note):
    m = re.match(r"\(cerca de ([^)]*)\)", note)
    if not m:
        return 0
    t = m.group(1)
    mins = re.search(r"(\d+) minutos?", t)
    secs = re.search(r"(\d+) segundos", t)
    return (int(mins.group(1)) * 60 if mins else 0) + (int(secs.group(1)) if secs else 0)


def main(pdf):
    notes = [s.notes_slide.notes_text_frame.text for s in Presentation(DECK).slides]
    assert len(notes) == len(TITULOS)
    tmp = tempfile.mkdtemp()
    pages = pymupdf.open(pdf)
    imgs = []
    for i, p in enumerate(pages):
        f = os.path.join(tmp, f"s{i + 1:02d}.png")
        p.get_pixmap(dpi=110).save(f)
        imgs.append(f)

    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    for side in ("left_margin", "right_margin"):
        setattr(sec, side, Cm(2))
    sec.top_margin = sec.bottom_margin = Cm(1.8)
    st = doc.styles["Normal"]
    st.font.name = "Calibri"
    st.font.size = Pt(12)

    h = doc.add_paragraph()
    r = h.add_run("Roteiro da apresentação oral")
    r.bold, r.font.size, r.font.color.rgb = True, Pt(20), NAVY
    p = doc.add_paragraph()
    r = p.add_run("Estado atual do tratamento cirúrgico dos tumores do mediastino anterior: "
                  "revisão sistemática das abordagens aberta, videotoracoscópica e robótica")
    r.bold, r.font.size = True, Pt(13)
    total = sum(seconds(n) for n in notes)
    p = doc.add_paragraph()
    r = p.add_run(f"16 slides | tempo previsto de fala: cerca de {total // 60} min {total % 60:02d} s, "
                  "dentro dos 15 minutos. Leia em ritmo calmo; os números em negrito no slide são os que a plateia "
                  "deve guardar.")
    r.font.size, r.font.color.rgb = Pt(11), GRAY

    acc = 0
    for i, (tit, note, img) in enumerate(zip(TITULOS, notes, imgs), 1):
        s = seconds(note)
        fala = re.sub(r"^\([^)]*\)\s*", "", note)
        doc.add_paragraph()
        p = doc.add_paragraph()
        p.paragraph_format.keep_with_next = True
        r = p.add_run(f"Slide {i}  |  {tit}")
        r.bold, r.font.size, r.font.color.rgb = True, Pt(15), NAVY
        acc += s
        r = p.add_run(f"     {s // 60}:{s % 60:02d} (acumulado {acc // 60}:{acc % 60:02d})")
        r.bold, r.font.size, r.font.color.rgb = True, Pt(11), ORANGE
        pi = doc.add_paragraph()
        pi.alignment = WD_ALIGN_PARAGRAPH.CENTER
        pi.paragraph_format.keep_with_next = True
        pi.add_run().add_picture(img, width=Cm(12.5))
        pf = doc.add_paragraph(fala)
        pf.paragraph_format.line_spacing = 1.3
        pf.paragraph_format.space_after = Pt(6)

    doc.save(OUT)
    print(OUT, "| total", total, "s")


if __name__ == "__main__":
    main(sys.argv[1])
