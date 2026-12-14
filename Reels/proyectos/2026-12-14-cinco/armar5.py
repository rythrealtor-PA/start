"""Video 5 (wire fraud antes de las fiestas) — Bere verde agua + blanco.
0–1.7 s: título detrás de la cabeza "closing on a house before / HOLIDAYS?" (sin subtítulos: es lo que dice).
2.3–4.95 s: tarjeta de email falso ("1 behind") detrás de la cabeza mientras dice "a simple email could steal your down payment".
Desde 1.72 s: Bere a la altura del pecho (polo azul = buen contraste)."""
import json, os
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__)); A = Armador(f"{P}/palabras5.json")
SAFE = [160, 1240, 920, 1500]; FIN = 26.45; TEAL_D = "#0B6E63"
capas = {"max_width": 760, "overlays": [
    {"style": "5-titulo-detras", "start": 0.0, "end": 1.70, "overlap": 40, "min_top": 250, "gap": -40, "in": 0.25, "out": 0.18,
     "lines": [{"t": "closing on a house before", "font": "serif", "color": TEAL_D, "fit": True, "max_size": 70},
               {"t": "HOLIDAYS?", "font": "heavy", "gradient": [TEAL_D, "#1DBFA8"], "fit": True, "max_size": 165, "shadow": 0.3}]},
    {"style": "3-one-behind", "start": 2.30, "end": 4.95, "overlap": 150, "min_top": 250, "in": 0.35, "out": 0.3,
     "lines": [{"image": "img/email.png", "width": 720, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}]}
json.dump(capas, open(f"{P}/capas5.json", "w"), indent=1)
A.find("holidays?")
BL = [(["Let/w me/w tell/y", "you/w that/w"], 0), (["a/w simple/w email/y", "could/w steal/y", "your/w down/y payment./y"], 0),
      (["Everyone/w is/w busy/y"], 1), (["and/w scammers/y", "know/w it./w"], 0), (["So/w how/w does/w", "it/w happen?/y"], 0),
      (["You/w will/w think/w", "it/w looks/w fake/y"], 1), (["but/w it/w looks/w exactly/y", "like/w your/w title/y company/y"], 0),
      (["saying/w that/w the/w", "wiring/y instructions/y", "change./y"], 1), (["So/w before/w you/w", "send/y any/w money,/y"], 0),
      (["call/y your/w", "title/y company/y"], 1), (["at/w the/w number/w you/w", "already/y know/y"], 0),
      (["and/w never/y trust/w", "new/w instructions/w"], 1), (["sent/w by/w email/y", "before/w checking/y it/w", "very/y well./y"], 0),
      (["Save/y this/w and/w", "share/y it/w"], 1), (["with/w anyone/w that/w is/w", "closing/y this/y month./y"], 0)]
raw = [(A.lines(s), lr) for s, lr in BL]; out = []
for k, (ls, lr) in enumerate(raw):
    st = ls[0][0][2]; en = (raw[k + 1][0][0][0][2] - 0.06) if k + 1 < len(raw) else FIN
    b = {"start": round(st, 2), "end": round(en, 2), "size": 135, "lines": ls, "safe": SAFE, "y": 1370}
    if lr: b["enter"] = "lr"
    out.append(b)
assert out[0]["start"] >= 1.70
json.dump({"accent": "#3EE0C8", "blocks": out}, open(f"{P}/bere5.json", "w"), indent=1, ensure_ascii=False)
for b in out: print(f"{b['start']:5.2f}-{b['end']:5.2f}", b.get("enter", "  "), " / ".join(" ".join(t for t, c, a in l) for l in b["lines"]))
