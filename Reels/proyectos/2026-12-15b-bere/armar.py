"""Bere edit (amarillo + blanco, como la referencia "que los espero el día SÁBADO 5 DE DICIEMBRE") sin cortes.
Varía arriba / abajo: ARRIBA mientras hay imagen de fondo (la parte de arriba de la imagen va oscurecida = se lee),
ABAJO (traje, a la altura del pecho) cuando no hay imagen. 4 imágenes de fondo relacionadas (fondos.json).
El video original termina en negro desde 31.07 s.
Corrección de la transcripción: "Ingresos papeles" → "Sin esos papeles" (verificado con una 2.ª pasada) (se deja, no se corta)."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__)); A = Armador(f"{P}/palabras.json")
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]; FIN = 31.00
FONDOS = [("porcelanato", 0.00, 4.83), ("acabados", 4.84, 11.53), ("entrega", 13.26, 19.91), ("papeles", 26.34, FIN)]
BL = [(["Te/w prometieron/w", "porcelanato/y"], 0), (["y/w te/w entregaron/w", "cerámico./y"], 1),
      (["¿Puedes/w pedir/w que/w", "te/w rebajen/y el/w precio?/y"], 0), (["Cuando/w firmas/w", "en/w planos,/y"], 1),
      (["la/w inmobiliaria/w", "tiene/w que/w darte/y"], 0), (["el/w plano/y de/w", "distribución/y"], 1),
      (["y/w la/w descripción/w", "de/w los/w acabados./y"], 0), (["Guárdalos/y porque/w", "son/w tu/w prueba./y"], 1),
      (["El/w día/w de/w", "la/w entrega,/y"], 0), (["compara./y"], 1), (["Si/w lo/w que/w recibes/w", "no/w es/w lo/w que/w"], 0),
      (["dice/w el/w contrato,/y"], 1), (["déjalo/w por/w escrito/y", "ahí/w mismo./y"], 0), (["El/w código/y del/w", "consumidor/y"], 0),
      (["te/w permite/w exigir/y", "que/w lo/w reparen,/y"], 1), (["que/w te/w rebajen/y", "el/w precio/y"], 0),
      (["o,/w según/w el/w caso,/w", "resolver/y el/w contrato./y"], 1), (["Ingresos/w=Sin__esos papeles/y"], 0),
      (["es/w tu/w palabra/y", "contra/w la/w"], 1), (["de/w la/w", "inmobiliaria./y"], 0)]
raw = [(A.lines(s), lr) for s, lr in BL]; out = []
for k, (ls, lr) in enumerate(raw):
    st = ls[0][0][2]; en = (raw[k + 1][0][0][0][2] - 0.06) if k + 1 < len(raw) else FIN
    arriba = any(a - 0.05 <= st < b for _, a, b in FONDOS)
    if arriba: assert any(a - 0.05 <= st and en <= b + 0.1 for _, a, b in FONDOS), ("bloque arriba sin imagen", st, en)
    b = {"start": round(st, 2), "end": round(en, 2), "size": 135, "lines": ls,
         "safe": TOP if arriba else LOW, "y": 338 if arriba else 1290}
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
