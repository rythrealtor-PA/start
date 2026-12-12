"""Bere edit (igual al 2026-12-11) pero variando la posición: pecho (MID) y abajo (LOW), nunca arriba.
Sin subtítulos donde el video ya trae texto arriba: 0.0–2.9 s ("El proyecto se cayó / el terreno estaba en un
fideicomiso") y 15.9–16.7 s ("IMPOSIBLE"). Zonas seguras Reels/TikTok: x 160–920, y entre 960 y 1440."""
import json, unicodedata, os
P = os.path.dirname(os.path.abspath(__file__))
w = json.load(open(f"{P}/palabras.json"))["words"]
norm = lambda s: unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode().strip(".,?¿!¡ ")
toks = [norm(x["w"]) for x in w]; pos = 0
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
MID, LOW = [160, 960, 920, 1190], [160, 1220, 920, 1440]
TEXTO_PROPIO = [(0.0, 2.9), (15.9, 16.7)]      # el video ya trae texto: no poner subtítulos
pos = next(i for i, x in enumerate(w) if x["start"] >= 2.9)   # empezar después del texto del inicio
BL = [["puede/w volver/y", "a/w manos/y"], ["de/w la/w", "inmobiliaria/y"], ["Si/w compraste/w", "en/w planos/y"],
      ["y/w el/w terreno/y", "está/w en/w un/w"], ["fideicomiso/y"], ["pasan/w los/w", "años/y"],
      ["y/w el/w proyecto/y", "ya/w no/w se/w puede/w"], ["construir/y"], ["la/w ley/y de/w", "bancos/y"],
      ["dice/w que/w el/w", "fideicomiso/y"], ["se/w termina/y cuando/w", "el/w objeto/y"], ["se/w vuelve/w"],
      ["¿Y/w a/w quién/w se/w", "entrega/w el/w terreno?/y"], ["A/w quien/w diga/w", "el/w contrato/y"],
      ["de/w fideicomiso/y"], ["Si/w el/w contrato/y", "no/w dice/w nada/y"], ["vuelve/w a/w quien/w", "lo/w constituyó/y"],
      ["Y/w en/w un/w proyecto/y", "por/w lo/w general/w"], ["es/w la/w", "inmobiliaria/y"],
      ["Si/w el/w contrato/y", "no/w te/w nombra/y"], ["el/w terreno/y", "no/w es/w para/w ti/y"],
      ["Por/w eso/w antes/w", "de/w pagar/y"], ["pide/w el/w contrato/y", "de/w fideicomiso/y"],
      ["y/w busca/w una/w", "sola/y cláusula/y"], ["¿A/w quién/w van/w", "los/w bienes/y"],
      ["si/w el/w proyecto/y", "no/w se/w concluye?/y"]]
LR = {2, 3, 4, 9, 10, 11, 16, 17, 18, 23, 24}   # tramos de izquierda a derecha
blocks = [block(b) for b in BL]; FIN = 39.0; out = []
for k, ls in enumerate(blocks):
    st = ls[0][0][2]; en = (blocks[k + 1][0][0][2] - 0.06) if k + 1 < len(blocks) else FIN
    for a, z in TEXTO_PROPIO:                     # cortar el bloque antes del texto propio del video
        if st < a < en: en = a - 0.05
        if a <= st < z:                           # o empezarlo apenas se va ese texto
            st = round(z + 0.05, 2)
            for l in ls:
                for x in l: x[2] = max(x[2], st)
    b = {"start": st, "end": round(en, 2), "size": 135, "lines": ls, "safe": MID if k % 2 == 0 else LOW}
    if k in LR: b["enter"] = "lr"
    out.append(b)
for b in out:
    for a, z in TEXTO_PROPIO: assert not (b["start"] < z and b["end"] > a), ("choca con texto propio", b["start"])
json.dump({"blocks": out}, open(f"{P}/bere.json", "w"), indent=1, ensure_ascii=False)
for k, b in enumerate(out): print(f"{b['start']:5.2f}-{b['end']:5.2f}", "MID" if b["safe"] is MID else "LOW", "LR" if k in LR else "  ", " / ".join(" ".join(t for t, c, a in l) for l in b["lines"]))
