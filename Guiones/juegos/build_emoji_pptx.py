"""Build the 'Guess the Poconos Town' emoji game as a .pptx (opens in Google Slides)."""
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

GREEN = RGBColor(0x1F, 0x3D, 0x2B)
GOLD = RGBColor(0xC9, 0xA2, 0x27)
CREAM = RGBColor(0xF3, 0xE9, 0xCF)

EMOJIS = [
    ("🏞️🎶", "Lake Harmony"), ("⛰️🏠", "Mountainhome"), ("☁️🔝", "Skytop"), ("🟢🏘️", "Greentown"),
    ("🏞️🏘️", "Lakeville"), ("⭐💡", "Starlight"), ("💨💧", "Swiftwater"), ("🏅🏈", "Jim Thorpe"),
    ("📏🦆", "Long Pond"), ("😇🏞️", "Paradise Valley"), ("👑🏞️", "Lords Valley"), ("⛰️🌲", "Pocono Pines"),
    ("💧🕳️", "Delaware Water Gap"), ("💪😓", "Effort"), ("⛵🏰", "Saylorsburg"), ("☀️🧴🏘️", "Tannersville"),
    ("👮⭐🏞️", "Marshalls Creek"), ("🏴󠁧󠁢󠁳󠁣󠁴󠁿🏃", "Scotrun"), ("🥇🏘️", "Gouldsboro"),
]

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
W, H = prs.slide_width, prs.slide_height
blank = prs.slide_layouts[6]

def bg(slide, color):
    f = slide.background.fill; f.solid(); f.fore_color.rgb = color

def text(slide, x, y, w, h, s, size, color, bold=False):
    tb = slide.shapes.add_textbox(x, y, w, h); tf = tb.text_frame
    tf.word_wrap = True; tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = s; r.font.size = Pt(size); r.font.bold = bold; r.font.color.rgb = color
    return tb

def card(slide, x, y, w, h):
    c = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
    c.fill.solid(); c.fill.fore_color.rgb = CREAM; c.line.fill.background()
    return c

# Title slide
s = prs.slides.add_slide(blank); bg(s, GREEN)
text(s, 0, Inches(1.2), W, Inches(1.6), "🧩", 110, CREAM)
text(s, 0, Inches(2.9), W, Inches(1.3), "Guess the Poconos Town", 60, CREAM, True)
text(s, 0, Inches(4.1), W, Inches(0.8), "from the emojis", 30, CREAM)
text(s, 0, Inches(6.4), W, Inches(0.6), "ASHWOOD REAL ESTATE", 20, GOLD, True)

for i, (e, a) in enumerate(EMOJIS, 1):
    q = prs.slides.add_slide(blank); bg(q, GREEN)
    text(q, Inches(0.4), Inches(0.3), Inches(2), Inches(0.7), f"#{i}", 26, CREAM, True)
    card(q, Inches(3.4), Inches(1.6), Inches(6.5), Inches(3.4))
    text(q, Inches(3.4), Inches(1.6), Inches(6.5), Inches(3.4), e, 150, GREEN)
    text(q, 0, Inches(5.4), W, Inches(0.8), "Guess the Poconos town", 30, CREAM)

    r = prs.slides.add_slide(blank); bg(r, GOLD)
    text(r, Inches(0.4), Inches(0.3), Inches(2), Inches(0.7), f"#{i}", 26, GREEN, True)
    card(r, Inches(4.9), Inches(1.2), Inches(3.5), Inches(1.9))
    text(r, Inches(4.9), Inches(1.2), Inches(3.5), Inches(1.9), e, 80, GREEN)
    text(r, 0, Inches(3.6), W, Inches(1.8), a, 72, GREEN, True)

out = sys.argv[1] if len(sys.argv) > 1 else "Guess-the-Poconos-Town-Emojis.pptx"
prs.save(out)
print(out, len(prs.slides), "slides")
