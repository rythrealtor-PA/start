"""Video 3 ("…bought a home this year? Don't throw away these papers…"): subtítulos normales (blanco/dorado).
0–1.25 s: estilo 7 atrás — "bought a home" + "this year?" detrás de la cabeza.
1.28–4.2 s: estilo 6 adelante, a la altura del pecho — "Don't / throw away / these papers" + "before tax time".
Desde 6.78 s: lista numerada ARRIBA (1. Closing disclosure, 2. Mortgage interest form, 3. Property tax bills), cada punto
entra cuando lo dice y se queda hasta 21.5 s. Sin subtítulos mientras dice el punto de la lista (no duplicar)."""
import json, os
P = os.path.dirname(os.path.abspath(__file__))
GRAD = ["#F6C453", "#E8743B"]   # dorado → naranja: se lee sobre el polo azul marino
capas = {"max_width": 760, "overlays": [
    {"style": "7-atras", "start": 0.0, "end": 1.25, "overlap": 55, "min_top": 250, "gap": -95, "in": 0.22, "out": 0.15, "stagger": 0.05,
     "lines": [{"t": "bought a home", "font": "sans_bold", "color": "#161616", "size": 72, "shadow": 0.15, "dx": -110},
               {"t": "this year?", "font": "didone_italic", "gradient": ["#6E1E3A", "#E36A3F"], "size": 175, "opacity": 0.95, "shadow": 0, "dx": 30}]},
    {"style": "6-palabra-del-medio", "start": 1.28, "end": 4.20, "front": True, "y": 1300, "gap": -45, "stagger": 0.24, "in": 0.28,
     "lines": [{"t": "Don't", "font": "didone", "color": "#FFFFFF", "size": 120, "shadow": 0.45, "dx": -90},
               {"t": "throw away", "font": "didone", "gradient": GRAD, "size": 150, "opacity": 0.95, "shadow": 0.25},
               {"t": "these papers", "font": "didone", "color": "#FFFFFF", "size": 82, "shadow": 0.45, "dx": 90}]},
    {"style": "6b", "start": 3.00, "end": 4.20, "front": True, "y": 1530, "in": 0.22,
     "lines": [{"t": "before TAX TIME", "font": "sans_bold", "color": "#FFFFFF", "size": 62, "shadow": 0.5, "dx": 90}]}]}
json.dump(capas, open(f"{P}/capas3.json", "w"), indent=1)
lista = {"x": 150, "y": 290, "dy": 104, "end": 21.50, "size": 50, "badge": "#E8B04B",
         "items": [{"t": "Closing disclosure", "at": 6.78}, {"t": "Mortgage interest form", "at": 11.26}, {"t": "Property tax bills", "at": 15.74}]}
json.dump(lista, open(f"{P}/lista3.json", "w"), indent=1)
# subtítulos: desde 4.3 s, sin las frases de la lista (ya están arriba)
QUITAR = [(0.0, 4.25), (6.70, 8.60), (11.20, 13.20), (15.70, 17.50)]
d = json.load(open(f"{P}/palabras3.json"))
d["words"] = [x for x in d["words"] if not any(a <= x["start"] < b for a, b in QUITAR)]
json.dump(d, open(f"{P}/palabras3_subs.json", "w"), ensure_ascii=False)
open(f"{P}/kw3.txt", "w").write("lot,taxes,paid,lender,January,always,tax,professional,Save,friend")
print(" ".join(f"{x['w']}" for x in d["words"]))
