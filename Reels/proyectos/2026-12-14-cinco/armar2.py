"""Video 2 ("This program…"): hook 0–6 s con texto a cada lado (derecha: 0% DOWN; izquierda: $20,000 que cuenta),
3 behind en "three programs from good to best" (#3 PHFA, #2 USDA, #1 Monroe County) y subtítulos desde 6.2 s.
Sin subtítulos mientras está el texto del hook (no duplicar lo que dice)."""
import json, os
from PIL import Image, ImageDraw, ImageFont
P = os.path.dirname(os.path.abspath(__file__))
F = "/usr/share/fonts/opentype/inter/Inter-Black.otf"

# --- imágenes con etiqueta del programa (arriba, porque la cabeza tapa la parte de abajo) ---
def etiqueta(src, dst, texto):
    im = Image.open(src).convert("RGB"); w, h = im.size
    im = im.crop((0, int(h * 0.12), w, int(h * 0.12) + int(w * 0.78)))      # 4:3 aprox
    im = im.resize((1000, 780), Image.LANCZOS); d = ImageDraw.Draw(im)
    f = ImageFont.truetype(F, 74); tw = d.textlength(texto, font=f)
    d.rounded_rectangle((36, 34, 36 + tw + 60, 34 + 112), radius=26, fill=(22, 22, 22))
    d.text((66, 46), texto, font=f, fill=(238, 203, 74))
    im.save(dst, quality=94)
etiqueta(f"{P}/img/keys.jpg", f"{P}/img/p3_phfa.jpg", "#3 PHFA")
etiqueta(f"{P}/img/rural.jpg", f"{P}/img/p2_usda.jpg", "#2 USDA")
etiqueta(f"{P}/img/poconos.jpg", f"{P}/img/p1_monroe.jpg", "#1 MONROE")

GOLD, DARK = "#8C5E0E", "#161616"   # dorado más oscuro: se lee sobre la pared clara
capas = {"max_width": 760, "overlays": [
    # 0.0–2.55 "This program lets you buy a house with zero percent down" → lado DERECHO (levanta la mano izquierda)
    {"style": "hook-lado", "start": 0.0, "end": 2.55, "y": 430, "min_top": 250, "front": True, "stagger": 0.08,
     "lines": [{"t": "this program", "font": "serif", "color": GOLD, "size": 72, "dx": 200},
               {"t": "0%", "font": "heavy", "color": DARK, "size": 165, "dx": 200},
               {"t": "DOWN", "font": "heavy", "color": DARK, "size": 112, "dx": 200}]},
    # 2.6–6.0 "and this one gives you up to $20,000 to help you close" → lado IZQUIERDO
    {"style": "hook-lado", "start": 2.62, "end": 6.05, "y": 430, "min_top": 250, "front": True, "stagger": 0.08,
     "lines": [{"t": "and this one", "font": "serif", "color": GOLD, "size": 72, "dx": -150},
               {"count": 20000, "fmt": "${:,}", "font": "heavy", "color": DARK, "max_size": 112, "count_delay": 1.4,
                "count_time": 0.9, "dx": -150},
               {"t": "to help you close", "font": "serif", "color": GOLD, "size": 60, "dx": -150}]},
    # 9.14–11.6 "here are three programs from good to best" → 3 behind
    {"style": "1-three-behind", "layout": "row", "start": 9.1, "end": 11.62, "overlap": 150, "stagger": 0.15,
     "in": 0.4, "out": 0.3,
     "lines": [{"image": "img/p3_phfa.jpg", "width": 330, "height": 257, "border": 8, "rotate": -6, "x": 235, "dy": 10},
               {"image": "img/p2_usda.jpg", "width": 330, "height": 257, "border": 8, "rotate": 3, "x": 540, "dy": -90},
               {"image": "img/p1_monroe.jpg", "width": 330, "height": 257, "border": 8, "rotate": 6, "x": 830, "dy": 20}]}]}
json.dump(capas, open(f"{P}/capas2.json", "w"), indent=1)

# --- palabras corregidas para subtítulos (desde 6.2 s) ---
d = json.load(open(f"{P}/palabras2.json")); ws = d["words"]; out = []
i = 0
while i < len(ws):
    x = dict(ws[i])
    if i + 1 < len(ws) and ws[i + 1]["w"].startswith(",000"):           # "$20" ",000" → "$20,000"
        x["w"] = x["w"] + ws[i + 1]["w"]; x["end"] = ws[i + 1]["end"]; i += 1
    out.append(x); i += 1
fix = {"legible": "eligible"}
res = []; k = 0
while k < len(out):
    x = out[k]
    if x["w"] == "PHA" and out[k + 1]["w"] == "Fakie":                   # "PHA Fakie Sun Advantage" → "PHFA Keystone Advantage"
        res.append(dict(x, w="PHFA")); res.append(dict(out[k + 1], w="Keystone", end=out[k + 2]["end"])); k += 3; continue
    if x["w"] in fix: x = dict(x, w=fix[x["w"]])
    res.append(x); k += 1
d["words"] = [x for x in res if x["start"] >= 6.2]
json.dump(d, open(f"{P}/palabras2_desde6.json", "w"), ensure_ascii=False)
print(" ".join(x["w"] for x in d["words"]))
open(f"{P}/kw2.txt", "w").write("zero,$20,000,first,Monroe,County,three,PHFA,Keystone,6,000,USDA,$20,000,5,000,forgiven,10,years,longer,less,nothing,income,limits,DM")
