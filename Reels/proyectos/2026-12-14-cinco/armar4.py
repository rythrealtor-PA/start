"""Video 4 (USDA, preguntas y respuestas) — Bere verde agua + blanco.
Título fijo arriba "USDA LOAN" (degradado verde agua, rebota al entrar y late a los 6.0 s cuando lo dice).
Preguntas COMPLETAS a la altura del pecho, un poco antes de que las diga; respuestas palabra por palabra."""
import json, os
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__)); A = Armador(f"{P}/palabras4.json")
SAFE = [160, 1200, 920, 1480]; FIN = 21.70
Q = lambda s, t: dict(lines=A.lines(s, todo_en=t), start=t, q=True)
R = lambda s, lr=False: dict(lines=A.lines(s), lr=lr)
BL = [
    Q(["Can/w you/w buy/w a/w house/w", "in/w the/w Poconos/y", "with/w 0%/y down?/y"], 0.0),
    R(["For/w a/w lot/w of/w", "people,/w yes./y"]),
    Q(["Do/w you/w need/w", "to/w be/w a/w farmer?/y"], 3.60),
    R(["No,/y"]),
    R(["but/w it's/w for/w", "regular/y homes./y"], lr=True),
    Q(["Does/w it/w work/w in/w", "Monroe/y County?/y"], 8.25),
    R(["In/w most/w of/w it,/w", "yes,/y"]),
    R(["but/w every/w address/y", "has/w to/w be/w checked./y"], lr=True),
    Q(["Is/w there/w a/w", "limit?/y"], 12.55),
    R(["Yes,/y and/w is/w=it's", "your/w household/y income./y"], lr=True),
    R(["And/w that's/w the/w part/w", "that/w surprised/y people./w"]),
    R(["If/w you/w want/w me/w to/w", "check/w an/w exact/y address,/y"], lr=True),
    R(["comment/y=COMMENT 0%/y=\"0%\""]),
    R(["and/w send/w me/w", "the/w address./y"], lr=True),
]
out = []
for k, b in enumerate(BL):
    ls = [[x for x in l if x[0]] for l in b["lines"]]; ls = [l for l in ls if l]
    st = b.get("start", ls[0][0][2])
    nxt = BL[k + 1] if k + 1 < len(BL) else None
    en = (nxt.get("start", nxt["lines"][0][0][2]) - 0.06) if nxt else FIN
    blk = {"start": round(st, 2), "end": round(en, 2), "size": 120 if b.get("q") else 135, "lines": ls, "safe": SAFE, "y": 1340}
    if b.get("lr"): blk["enter"] = "lr"
    out.append(blk)
spec = {"accent": "#3EE0C8", "blocks": out,
        "titles": [{"text": "USDA LOAN", "big": "USDA LOAN", "start": 0.0, "end": FIN, "y": 440, "size": 175, "max_w": 820,
                    "grad": ["#0E9C8C", "#B8FFF1"], "pulses": [6.0], "drop": 260}]}
json.dump(spec, open(f"{P}/bere4.json", "w"), indent=1, ensure_ascii=False)
for b in out: print(f"{b['start']:5.2f}-{b['end']:5.2f}", b.get("enter", "  "), " / ".join(" ".join(f"{t}" for t, c, a in l) for l in b["lines"]))
