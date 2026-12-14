"""Video 1 (first-time homebuyer): subtítulos normales (blanco/dorado).
0–4.27 s: "Title degradado" arriba de la cabeza: "they count as a / FIRST-TIME / homebuyer" (late cuando dice "first-time").
4.30–6.10 s: b-roll con texto propio (FIRST-TIME HOME BUYERS PROGRAM) → sin subtítulos.
7.2–8.62 s: estilo 2 detrás de la cabeza "in the last / 3 YEARS" (sin esas palabras en los subtítulos)."""
import json, os
P = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(f"{P}/palabras1.json")); ws = []; i = 0
while i < len(d["words"]):
    x = dict(d["words"][i])
    if i + 1 < len(d["words"]) and d["words"][i + 1]["w"].startswith("-time"):        # "first" + "-time" → "first-time"
        x["w"] += d["words"][i + 1]["w"]; x["end"] = d["words"][i + 1]["end"]; i += 1
    ws.append(x); i += 1
TITULO = (0.70, 2.45)            # "they count as a first-time homebuyer" (va en el título)
BROLL = (4.10, 5.95)             # "For many programs, first-time homebuyers mean" (el b-roll ya trae ese texto)
YEARS = (7.20, 8.62)             # "in the last three years" (estilo 2)
subs = []
for x in ws:
    if any(a <= x["start"] < b for a, b in (TITULO, BROLL, YEARS)): continue
    if BROLL[1] <= x["start"] < 6.13: x["start"] = 6.13      # el b-roll termina en 6.10
    subs.append(x)
json.dump(dict(d, words=subs), open(f"{P}/palabras1_subs.json", "w"), ensure_ascii=False)
open(f"{P}/kw1.txt", "w").write("understand,before,sold,renting,qualify,again,programs,down,payment,closing,cost,count,message")
spec = {"blocks": [], "titles": [{"text": "they count as a first-time homebuyer", "big": "first-time", "start": 0.0, "end": 4.27,
                                  "y": 455, "size": 175, "size_small": 72, "max_w": 760, "grad": ["#D08C00", "#FFE07A"], "pulses": [1.58], "drop": 240}]}
json.dump(spec, open(f"{P}/titulo1.json", "w"), indent=1)
capas = {"max_width": 760, "overlays": [
    {"style": "2-texto-grande-detras", "start": 7.20, "end": 8.62, "overlap": 60, "min_top": 250, "gap": -45, "hide_captions": True,
     "lines": [{"t": "in the last", "font": "serif", "color": "#8C5E0E", "size": 78, "dx": -60},
               {"t": "3 YEARS", "font": "heavy", "color": "#161616", "fit": True, "max_size": 165}]}]}
json.dump(capas, open(f"{P}/capas1.json", "w"), indent=1)
print(" ".join(f"{x['w']}" for x in subs))
