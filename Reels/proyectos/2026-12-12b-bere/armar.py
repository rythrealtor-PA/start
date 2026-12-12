"""Bere edit (igual a los anteriores) a la altura del texto propio del inicio (pecho, y≈1170–1450, centrado).
El video trae texto propio de 0.0 a 3.7 s: los subtítulos empiezan cuando ese texto se va. Sin cortes."""
import json, unicodedata, os
P = os.path.dirname(os.path.abspath(__file__))
w = json.load(open(f"{P}/palabras.json"))["words"]
norm = lambda s: unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode().strip(".,?¿!¡ ")
toks = [norm(x["w"]) for x in w]
SAFE = [160, 1170, 920, 1450]
TEXTO_PROPIO = [(0.0, 3.7)]
FIN = 33.1                                        # cuadros negros desde 33.18
pos = next(i for i, x in enumerate(w) if x["w"].lower().startswith("porque"))
def block(spec):
    global pos
    lines = []
    for ln in spec:
        out = []
        for item in ln.split():
            t, c = item.rsplit("/", 1)
            while toks[pos] != norm(t): pos += 1
            out.append([t.upper() if c == "y" else t, c, round(w[pos]["start"], 2)]); pos += 1
        lines.append(out)
    return lines
BL = [["porque/w no/w siempre/y", "lo/w está/y"], ["En/w un/w contrato/y", "que/w revisé/w"], ["la/w inmobiliaria/y", "vendía/w"],
      ["departamentos/y"], ["sobre/w un/w terreno/y", "que/w en/w parte/y"], ["había/w comprado/w", "con/w reserva/y"],
      ["de/w propiedad/y"], ["Esa/w parte/y todavía/w", "no/w estaba/w"], ["inscrita/y a/w", "su/w nombre/y"],
      ["El/w código/y del/w", "consumidor/y"], ["la/w obliga/y a/w", "mostrarte/w"], ["antes/w de/w firmar/y"],
      ["la/w partida/y que/w", "acredite/w"], ["que/w es/w propietaria/y", "del/w terreno/y"],
      ["Y/w si/w te/w venden/w", "algo/w ajeno/y"], ["sin/w que/w lo/w", "sepas/y"], ["el/w código/y civil/y", "te/w permite/w"],
      ["pedir/w la/w", "rescisión/y"], ["que/w te/w devuelvan/w", "el/w precio/y"], ["y/w te/w", "indemnicen/y"],
      ["salvo/w que/w el/w", "vendedor/y"], ["adquiera/w el/w bien/y", "antes/w de/w que/w"], ["lo/w citen/w con/w", "tu/w demanda/y"],
      ["Pide/w la/w", "partida/y"], ["y/w lee/w quién/w es/w", "el/w titular/y registral/y"]]
LR = {2, 3, 4, 9, 10, 11, 16, 17, 18, 22, 23}   # tramos de izquierda a derecha
blocks = [block(b) for b in BL]; out = []
for k, ls in enumerate(blocks):
    st = ls[0][0][2]; en = (blocks[k + 1][0][0][2] - 0.06) if k + 1 < len(blocks) else FIN
    for a, z in TEXTO_PROPIO:
        if st < a < en: en = a - 0.05
        if a <= st < z:
            st = round(z + 0.05, 2)
            for l in ls:
                for x in l: x[2] = max(x[2], st)
    b = {"start": st, "end": round(en, 2), "size": 135, "lines": ls, "safe": SAFE}
    if k in LR: b["enter"] = "lr"
    out.append(b)
for b in out:
    for a, z in TEXTO_PROPIO: assert not (b["start"] < z and b["end"] > a), ("choca con texto propio", b["start"])
json.dump({"blocks": out}, open(f"{P}/bere.json", "w"), indent=1, ensure_ascii=False)
for k, b in enumerate(out): print(f"{b['start']:5.2f}-{b['end']:5.2f}", "LR" if k in LR else "  ", " / ".join(" ".join(t for t, c, a in l) for l in b["lines"]))
