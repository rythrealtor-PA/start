#!/usr/bin/env python3
"""Subtítulos estilo último video (captions.py, blanco + amarillo), arriba hasta 4:26 (fin de la 1a frase), luego abajo.
Algunas frases entran con barrido de izquierda a derecha. Sin cortes, sin imágenes, sin transiciones extra."""
import json, re, subprocess, os
R = "/home/user/start/Reels"; P = f"{R}/proyectos/2026-12-10-subs"
S = "/root/.claude/skills/synced/11997e79-5e1e-4e43-bcf5-06db68728ec1_37546017-43c4-45af-bef0-3bca7b02e9c2/editar-reels/scripts"
CORTE = 4.80          # 4:26 → fin de "…hasta que termines de pagar."
Y_ARRIBA, Y_ABAJO = 290, 1330
KW = "DEPA,reserva,propiedad,dueño,pagar,llaves,cuotas,Código,Civil,pacto,riesgo,tuyo,propietario,constancia,cancelación"
ACC = "#EECB4A"

d = json.load(open(f"{P}/palabras_l3.json")); ws = d["words"]
for i, w in enumerate(ws):          # palabras de duración 0 → mínimo 0.08 s
    if w["end"] - w["start"] < 0.08:
        w["end"] = round(w["start"] + 0.08, 2)
        if i + 1 < len(ws) and ws[i + 1]["start"] < w["end"]: ws[i + 1]["start"] = w["end"]
for nombre, sel in (("arriba", [w for w in ws if w["start"] < CORTE]), ("abajo", [w for w in ws if w["start"] >= CORTE])):
    json.dump(dict(d, words=sel), open(f"{P}/w_{nombre}.json", "w"), ensure_ascii=False)
def ass(nombre, y):
    subprocess.run(["python3", f"{S}/captions.py", "--words", f"{P}/w_{nombre}.json", "--keywords", KW, "--accent", ACC,
                    "--style", f"{R}/marca/estilo.md", "--fontsdir", f"{R}/marca/fuentes", "--size", "62", "--y", str(y),
                    "--max-words", "4", "--output", f"{P}/s_{nombre}.ass"], check=True)
    return open(f"{P}/s_{nombre}.ass").read()
a, b = ass("arriba", Y_ARRIBA), ass("abajo", Y_ABAJO)
head = a.split("[Events]")[0] + "[Events]\n" + a.split("[Events]")[1].splitlines()[1] + "\n"
ev = [l for l in (a + b).splitlines() if l.startswith("Dialogue:")]
POP = r"{\fscx88\fscy88\t(0,90,\fscx100\fscy100)}"
def ms(ts):
    h, m, x = ts.split(":"); return int(round((int(h) * 3600 + int(m) * 60 + float(x)) * 1000))
WIPE = 240
out, g, wipe, g0 = [], -1, False, 0
for l in ev:
    st = ms(l.split(",")[1])
    if POP in l:                     # primera palabra de una frase nueva
        g += 1; wipe = g % 3 == 1; g0 = st   # 1 de cada 3 frases entra de izquierda a derecha
        if wipe: l = l.replace(POP, "")
    e = st - g0
    if wipe and e < WIPE:
        y = re.search(r"\\pos\(540,(\d+)\)", l).group(1); k = e / WIPE
        x0 = int(141 + 859 * k); mx = int(510 + 30 * k); r = WIPE - e
        l = l.replace(r"{\an5\pos(540,%s)}" % y,
                      r"{\an5\clip(140,0,%d,1920)\t(0,%d,\clip(140,0,1000,1920))\move(%d,%s,540,%s,0,%d)}" % (x0, r, mx, y, y, r))
    out.append(l)
open(f"{P}/subs.ass", "w").write(head + "\n".join(out) + "\n")
print(len(out), "eventos,", g + 1, "frases")
