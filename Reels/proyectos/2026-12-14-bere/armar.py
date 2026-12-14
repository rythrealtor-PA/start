"""Bere edit (amarillo + blanco, como la referencia "que los espero el día SÁBADO 5 DE DICIEMBRE") sin cortes.
Varía arriba / abajo: ARRIBA mientras hay imagen de fondo (la parte de arriba de la imagen va oscurecida = se lee),
ABAJO (traje, a la altura del pecho) cuando no hay imagen. 4 imágenes de fondo relacionadas (fondos.json).
El video original termina en negro desde 40.83 s (se deja, no se corta)."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__)); A = Armador(f"{P}/palabras.json")
TOP, LOW = [160, 250, 920, 450], [160, 1160, 920, 1420]; FIN = 40.80
FONDOS = [("obra", 0.00, 4.90), ("boveda", 14.20, 20.05), ("dinero", 24.25, 32.00), ("contrato", 36.00, FIN)]
BL = [(["Tu/w inicial/y está/w", "en/w el/w fideicomiso/y"], 0), (["Las/w deudas/y del/w", "proyecto/y"], 1),
      (["también/w se/w pueden/w", "pagar/y desde/w ahí/w"], 0), (["Si/w pagaste/w", "tu/w inicial/y"], 0),
      (["a/w la/w cuenta/w del/w", "fideicomiso/y"], 1), (["y/w te/w dijeron/w que/w", "tu/w dinero/y"], 0),
      (["está/w protegido,/y"], 1), (["eso/w no/w es/w", "tan/w cierto/y"], 0), (["Está/w protegida/y", "de/w las/w deudas/w"], 1),
      (["personales/y de/w la/w", "inmobiliaria/y"], 0), (["Pero/w la/w ley/y", "de/w bancos/y"], 0),
      (["dice/w que/w los/w bienes/y", "del/w fideicomiso/y"], 1), (["responden/y por/w las/w", "obligaciones/y"], 0),
      (["que/w asume/w la/w", "fiduciaria/y"], 1), (["para/w cumplir/w el/w", "objetivo/y"], 0), (["del/w proyecto/y"], 1),
      (["y/w por/w lo/w que/w", "diga/w el/w contrato/y"], 0), (["Es/w decir,/w", "del/w mismo/w fondo/y"], 1),
      (["donde/w tú/w pagas/w", "tu/w dinero/y"], 0), (["se/w pueden/w pagar/w", "las/w deudas/y"], 1),
      (["que/w se/w asumen/w para/w", "sacar/w adelante/w la/w obra/y"], 0), (["Por/w eso,/w no/w basta/w", "con/w ver/y"], 1),
      (["que/w tu/w dinero/w entró/y", "al/w fideicomiso/y"], 0), (["mira/w el/w contrato/y"], 1),
      (["y/w mira/w qué/w pagos/y", "puede/w hacer/w"], 0), (["la/w fiduciaria/y con/w", "ese/w dinero/y"], 1)]
raw = [(A.lines(s), lr) for s, lr in BL]; out = []
for k, (ls, lr) in enumerate(raw):
    st = ls[0][0][2]; en = (raw[k + 1][0][0][0][2] - 0.06) if k + 1 < len(raw) else FIN
    arriba = any(a - 0.05 <= st < b for _, a, b in FONDOS)
    if arriba: assert any(a - 0.05 <= st and en <= b + 0.1 for _, a, b in FONDOS), ("bloque arriba sin imagen", st, en)
    b = {"start": round(st, 2), "end": round(en, 2), "size": 135, "lines": ls,
         "safe": TOP if arriba else LOW, "y": 350 if arriba else 1290}
    if lr: b["enter"] = "lr"
    out.append(b)
json.dump({"blocks": out}, open(f"{P}/bere.json", "w"), indent=1, ensure_ascii=False)
for b in out: print(f"{b['start']:5.2f}-{b['end']:5.2f}", "ARRIBA" if b["safe"] == TOP else "abajo ", b.get("enter", "  "),
                    " / ".join(" ".join(t for t, c, a in l) for l in b["lines"]))
# fondos: parte de arriba oscurecida (texto blanco/amarillo encima) + zoom lento
for n, a, z in FONDOS:
    im = np.asarray(Image.open(f"{P}/img/{n}.jpg").convert("RGB")).astype(np.float32); h = im.shape[0]; y = np.arange(h) / h
    k = np.where(y < 0.5, 0.45, np.where(y < 0.75, 0.45 + 0.55 * (y - 0.5) / 0.25, 1.0))[:, None, None]
    Image.fromarray((im * k).clip(0, 255).astype(np.uint8)).save(f"{P}/img/{n}_osc.jpg", quality=95)
    N = int((z - a + 0.6) * 30)
    os.system(f"ffmpeg -v error -y -loop 1 -i {P}/img/{n}_osc.jpg -vf \"scale=2160:2160,zoompan=z='1+0.07*on/{N}':x='iw/2-(iw/zoom/2)':"
              f"y='ih/2-(ih/zoom/2)':d=1:s=1080x1080:fps=30,eq=saturation=0.92,gblur=sigma=1.2,pad=1080:1920:0:0,format=yuv420p\" "
              f"-frames:v {N} -c:v libx264 -crf 16 {P}/img/bg_{n}.mp4")
json.dump({"overlays": [], "backgrounds": [{"video": f"img/bg_{n}.mp4", "start": a, "end": z, "fade": 0.3, "fade_y": [820, 1100]}
                                           for n, a, z in FONDOS]}, open(f"{P}/fondos.json", "w"), indent=1)
