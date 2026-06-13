import re
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate, Frame, PageTemplate, PageBreak, Paragraph, Preformatted,
    Spacer, Table, TableStyle
)
from reportlab.platypus.tableofcontents import TableOfContents

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "interview-prep-guide.md"
TARGET = ROOT / "interview-prep-guide.pdf"

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="TitleX", parent=styles["Title"], fontName="Helvetica-Bold",
    fontSize=28, leading=32, textColor=colors.HexColor("#102a43"), alignment=TA_CENTER,
    spaceAfter=20))
styles.add(ParagraphStyle(name="H1X", parent=styles["Heading1"], fontName="Helvetica-Bold",
    fontSize=20, leading=24, textColor=colors.HexColor("#102a43"), spaceBefore=14,
    spaceAfter=9, keepWithNext=True))
styles.add(ParagraphStyle(name="H2X", parent=styles["Heading2"], fontName="Helvetica-Bold",
    fontSize=14, leading=17, textColor=colors.HexColor("#145da0"), spaceBefore=12,
    spaceAfter=6, keepWithNext=True))
styles.add(ParagraphStyle(name="H3X", parent=styles["Heading3"], fontName="Helvetica-Bold",
    fontSize=10.5, leading=13, textColor=colors.HexColor("#1e3a5f"), spaceBefore=8,
    spaceAfter=4, keepWithNext=True))
styles.add(ParagraphStyle(name="BodyX", parent=styles["BodyText"], fontName="Helvetica",
    fontSize=8.5, leading=11.2, textColor=colors.HexColor("#172033"), spaceAfter=5))
styles.add(ParagraphStyle(name="BulletX", parent=styles["BodyX"], leftIndent=12, firstLineIndent=-7,
    bulletIndent=3, spaceAfter=3))
styles.add(ParagraphStyle(name="QuoteX", parent=styles["BodyX"], leftIndent=10, rightIndent=10,
    backColor=colors.HexColor("#eef6ff"), borderColor=colors.HexColor("#2f80ed"),
    borderWidth=1, borderPadding=6))
styles.add(ParagraphStyle(name="SmallX", parent=styles["BodyX"], fontSize=7, leading=9))

def inline(text):
    text = escape(text.strip())
    text = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r'<link href="\2" color="#145da0">\1</link>', text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"`([^`]+)`", r'<font name="Courier">\1</font>', text)
    return text

class GuideDoc(BaseDocTemplate):
    def __init__(self, filename):
        super().__init__(filename, pagesize=A4, rightMargin=15*mm, leftMargin=15*mm,
                         topMargin=18*mm, bottomMargin=17*mm, title="RAG, MCP & Agentic AI Interview Handbook",
                         author="Interview Preparation Guide")
        frame = Frame(self.leftMargin, self.bottomMargin, self.width, self.height, id="normal")
        self.addPageTemplates(PageTemplate(id="guide", frames=frame, onPage=self.decorate))
        self._bookmark_id = 0

    def beforeDocument(self):
        self._bookmark_id = 0

    def decorate(self, canvas, doc):
        canvas.saveState()
        canvas.setStrokeColor(colors.HexColor("#c6d7e6"))
        canvas.line(15*mm, 14*mm, A4[0]-15*mm, 14*mm)
        canvas.setFillColor(colors.HexColor("#637083"))
        canvas.setFont("Helvetica", 7)
        canvas.drawString(15*mm, 9*mm, "RAG, MCP & Agentic AI Interview Handbook")
        canvas.drawRightString(A4[0]-15*mm, 9*mm, f"Page {doc.page}")
        canvas.restoreState()

    def afterFlowable(self, flowable):
        if isinstance(flowable, Paragraph) and flowable.style.name in ("H1X", "H2X"):
            level = 0 if flowable.style.name == "H1X" else 1
            text = flowable.getPlainText()
            key = f"bookmark-{self._bookmark_id}"
            self._bookmark_id += 1
            self.canv.bookmarkPage(key)
            self.canv.addOutlineEntry(text, key, level=level, closed=False)
            self.notify("TOCEntry", (level, text, self.page, key))

def parse_table(lines):
    rows = []
    for line in lines:
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if all(re.fullmatch(r":?-{3,}:?", c) for c in cells):
            continue
        rows.append([Paragraph(inline(c), styles["SmallX"]) for c in cells])
    if not rows:
        return None
    widths = [170*mm/len(rows[0])] * len(rows[0])
    table = Table(rows, colWidths=widths, repeatRows=1, hAlign="LEFT")
    table.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), colors.HexColor("#173f5f")),
        ("TEXTCOLOR", (0,0), (-1,0), colors.white),
        ("GRID", (0,0), (-1,-1), .35, colors.HexColor("#b8c6d1")),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("ROWBACKGROUNDS", (0,1), (-1,-1), [colors.white, colors.HexColor("#f5f8fb")]),
        ("LEFTPADDING", (0,0), (-1,-1), 4), ("RIGHTPADDING", (0,0), (-1,-1), 4),
        ("TOPPADDING", (0,0), (-1,-1), 3), ("BOTTOMPADDING", (0,0), (-1,-1), 3),
    ]))
    return table

def build_story(md):
    lines = md.splitlines()
    story = [Spacer(1, 55*mm), Paragraph("RAG, MCP &amp; Agentic AI<br/>Interview Handbook", styles["TitleX"]),
             Paragraph("From foundations to architect-level production design", ParagraphStyle(
                 "Subtitle", parent=styles["BodyX"], fontSize=13, leading=16, alignment=TA_CENTER,
                 textColor=colors.HexColor("#355c7d"))), PageBreak(),
             Paragraph("Table of Contents", styles["H1X"])]
    toc = TableOfContents()
    toc.levelStyles = [
        ParagraphStyle(name="TOC0", fontName="Helvetica-Bold", fontSize=9, leading=12,
                       leftIndent=0, firstLineIndent=0, textColor=colors.HexColor("#102a43")),
        ParagraphStyle(name="TOC1", fontName="Helvetica", fontSize=7.5, leading=10,
                       leftIndent=12, firstLineIndent=0, textColor=colors.HexColor("#355c7d")),
    ]
    story += [toc, PageBreak()]
    i, in_code, code = 0, False, []
    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            if in_code:
                story.append(Preformatted("\n".join(code), ParagraphStyle("Code", parent=styles["Code"],
                    fontName="Courier", fontSize=6.5, leading=8, textColor=colors.white,
                    backColor=colors.HexColor("#132238"), borderPadding=7, spaceAfter=7)))
                code = []
                in_code = False
            else:
                in_code = True
            i += 1
            continue
        if in_code:
            code.append(line)
            i += 1
            continue
        if line.startswith("|") and i + 1 < len(lines) and lines[i+1].startswith("|"):
            block = []
            while i < len(lines) and lines[i].startswith("|"):
                block.append(lines[i]); i += 1
            table = parse_table(block)
            if table: story.append(table); story.append(Spacer(1, 5))
            continue
        if line.startswith("# "):
            text = line[2:]
            if text != "RAG, MCP & Agentic AI Interview Handbook":
                story.append(PageBreak())
            story.append(Paragraph(inline(text), styles["H1X"]))
        elif line.startswith("## "):
            story.append(Paragraph(inline(line[3:]), styles["H2X"]))
        elif line.startswith("### "):
            story.append(Paragraph(inline(line[4:]), styles["H3X"]))
        elif line.startswith("#### "):
            story.append(Paragraph(inline(line[5:]), styles["H3X"]))
        elif line.startswith("> "):
            story.append(Paragraph(inline(line[2:]), styles["QuoteX"]))
        elif re.match(r"^[-*] ", line):
            story.append(Paragraph(inline(line[2:]), styles["BulletX"], bulletText="•"))
        elif re.match(r"^\d+\. ", line):
            n, text = line.split(". ", 1)
            story.append(Paragraph(inline(text), styles["BulletX"], bulletText=f"{n}."))
        elif line.strip():
            story.append(Paragraph(inline(line), styles["BodyX"]))
        i += 1
    return story

doc = GuideDoc(str(TARGET))
doc.multiBuild(build_story(SOURCE.read_text(encoding="utf-8")))
print(TARGET)
