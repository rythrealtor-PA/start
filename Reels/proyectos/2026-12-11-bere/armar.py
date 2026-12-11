"""Bere edit arriba (zona segura x 160–920, y 270–520), igual al video del 2026-12-10, + 3 imágenes de fondo (fondos.json).
Palabra con "+" (ej. "de/w+") = no la captó la transcripción; se pone 0.22 s después de la anterior."""
import json, unicodedata, os
P = os.path.dirname(os.path.abspath(__file__))
w = json.load(open(f"{P}/palabras.json"))["words"]
norm = lambda s: unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode().strip(".,?¿!¡ ")
toks = [norm(x["w"]) for x in w]; pos = 0
def block(spec):
    global pos
    lines = []; last = 0
    for ln in spec:
        out = []
        for item in ln.split():
            t, c = item.rsplit("/", 1)
            if c.endswith("+"):
                c = c[:-1]; st = round(last + 0.22, 2)
            else:
                while toks[pos] != norm(t): pos += 1
                st = round(w[pos]["start"], 2); pos += 1
            last = st
            out.append([t.upper() if c == "y" else t, c, st])
        lines.append(out)
    return lines
BL = [["firmar/w revisa/y", "que/w quien/w firma/y"], ["por/w la/w", "inmobiliaria/y"], ["tenga/w poder/y", "vigente/y"],
      ["Tu/w contrato/y", "lo/w firma/w una/w"], ["persona/y en/w nombre/w", "de/w la/w empresa/y"], ["Si/w no/w tiene/w", "poder/y"],
      ["el/w código/y civil/y", "dice/w que/w"], ["el/w contrato/w es/w", "ineficaz/y"], ["para/w la/w", "empresa/y"],
      ["salvo/w que/w ella/w", "lo/w ratifique/y"], ["Por/w eso/w el/w código/y", "del/w consumidor/y"],
      ["obliga/y a/w la/w", "inmobiliaria/y"], ["a/w darte/w antes/w", "de/w firmar/y"], ["su/w partida/y", "registral/y"],
      ["y/w el/w nombre/w", "de/w sus/w representantes/y"], ["con/w la/w vigencia/y", "de/w+ poder/y inscrita/y"],
      ["Pídela/y y/w", "compara/y"], ["El/w nombre/y que/w", "aparece/w en/w la/w vigencia/y"],
      ["tiene/w que/w ser/w", "el/w de/w la/w persona/y"], ["que/w firma/y", "tu/w contrato/y"]]
LR = {1, 2, 3, 7, 8, 9, 13, 14, 17, 18}   # tramos de izquierda a derecha
blocks = [block(b) for b in BL]; dur = 25.7; out = []
for k, ls in enumerate(blocks):
    st = ls[0][0][2]; en = (blocks[k + 1][0][0][2] - 0.06) if k + 1 < len(blocks) else dur
    b = {"start": st, "end": round(en, 2), "y": 365, "size": 135, "lines": ls}
    if k in LR: b["enter"] = "lr"
    out.append(b)
json.dump({"safe": [160, 270, 920, 520], "blocks": out}, open(f"{P}/bere.json", "w"), indent=1, ensure_ascii=False)
for k, b in enumerate(out): print(f"{b['start']:5.2f}-{b['end']:5.2f}", "LR" if k in LR else "  ", " / ".join(" ".join(t for t, c, a in l) for l in b["lines"]))
