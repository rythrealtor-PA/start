"""Zona segura Reels/TikTok: x 160–920 (columna de botones libre), y 270–520 (bajo la barra de arriba, sobre la cabeza).
Bere edit arriba (espacio libre sobre la cabeza), misma fuente/tamaño que el seminario (Poppins Black, 135).
Algunos tramos entran de izquierda a derecha ("enter": "lr")."""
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
BL = [["Si/w firmas/y", "que/w conoces/w"], ["la/w situación/y", "registral/y"], ["del/w terreno/y"],
      ["puedes/w perder/y", "dos/w protecciones/y"], ["frente/w al/w", "código/y civil/y"],
      ["En/w un/w centro/y", "comercial/y"], ["el/w contrato/y", "que/w le/w dieron/w"], ["a/w una/w", "compradora/y"],
      ["decía/w que/w ella/w", "conocía/y"], ["la/w situación/y", "registral/y"],
      ["Parece/w una/w", "frase/y de/w trámite/y"], ["pero/w el/w terreno/y", "no/w estaba/w"],
      ["a/w nombre/y de/w", "quien/w le/w vendía/y"], ["El/w código/y civil/y", "dice/w que/w"],
      ["la/w venta/y de/w", "un/w bien/w ajeno/y"], ["es/w rescindible/y"], ["salvo/w que/w el/w", "comprador/y"],
      ["hubiese/w sabido/y", "que/w no/w era/w"], ["del/w vendedor/y"], ["y/w que/w pierdes/w", "el/w saneamiento/y"],
      ["si/w al/w firmar/y", "sabías/y"], ["que/w el/w bien/w", "era/w ajeno/y"], ["o/w litigioso/y"],
      ["Esa/w frase/y", "es/w la/w que/w"], ["van/w a/w usar/y", "para/w decir/w"], ["que/w sabías/y"],
      ["Antes/w de/w firmar/y", "una/w compra/y"], ["lee/w la/w", "partida/y"]]
LR = {1, 4, 5, 6, 11, 12, 16, 17, 18, 24, 25, 26}   # tramos de izquierda a derecha
blocks = [block(b) for b in BL]; dur = 35.8; out = []
for k, ls in enumerate(blocks):
    st = ls[0][0][2]; en = (blocks[k + 1][0][0][2] - 0.06) if k + 1 < len(blocks) else dur
    b = {"start": st, "end": round(en, 2), "y": 365, "size": 135, "lines": ls}
    if k in LR: b["enter"] = "lr"
    out.append(b)
json.dump({"safe": [160, 270, 920, 520], "blocks": out}, open(f"{P}/bere.json", "w"), indent=1, ensure_ascii=False)
for k, b in enumerate(out): print(f"{b['start']:5.2f}-{b['end']:5.2f}", "LR" if k in LR else "  ", " / ".join(" ".join(t for t, c, a in l) for l in b["lines"]))
