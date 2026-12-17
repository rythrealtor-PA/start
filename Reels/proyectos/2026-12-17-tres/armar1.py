"""V1 (convocatoria de junta). Bere edit amarillo + blanco, sin cortes (el original termina en negro desde 36.4 s).
ARRIBA mientras hay imagen de fondo detrás de la persona; ABAJO cuando no. "1 behind" (libro de leyes + mazo)
cuando dice "Lo dice el reglamento de la Ley de Propiedad Horizontal". "Convoca al presidente" verificado (2 modelos)."""
import json, os, sys
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__)); A = Armador(f"{P}/palabras1.json")
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]; FIN = 36.35
FONDOS = [("v1_avisos", 0.00, 9.14), ("v1_carta", 12.92, 18.86), ("v1_avisos", 18.90, 21.96), ("v1_agenda", 22.00, 25.40),
          ("v1_sala", 33.08, FIN)]
UNO = {"style": "3-one-behind", "start": 9.18, "end": 11.70, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
       "lines": [{"image": "img/v1_ley.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
BL = [(["Si/w tu/w reglamento/y", "interno/w no/w regula/y"], 0), (["la/w convocatoria,/y"], 1),
      (["la/w Junta/w se/w convoca/y", "con/w al/w menos/w"], 0), (["5/y días/y naturales/w", "de/w anticipación,/y"], 1),
      (["con/w aviso/y y/w con/w", "carteles/y pegados/w"], 0), (["en/w todo/w el/w", "edificio./y"], 1),
      (["Lo/w dice/w el/w", "reglamento/y de/w la/w"], 0), (["Ley/y de/w Propiedad/y", "Horizontal./y"], 1),
      (["Convoca/w al/w", "presidente./y"], 0),
      (["El/w aviso/y va/w", "por/w carta,/y"], 0), (["correo/y", "electrónico/y"], 1),
      (["u/w otro/w medio/w que/w", "deje/w constancia/y"], 0), (["de/w que/w se/w entregó/y", "y/w se/w recibió./y"], 1),
      (["Además,/w se/w ponen/w", "carteles/y"], 0), (["en/w los/w sitios/w", "visibles/y del/w edificio./y"], 1),
      (["Y/w la/w convocatoria/w", "tiene/w que/w tener/w"], 0), (["día,/y hora,/y lugar/y"], 1),
      (["y/w los/w temas/y", "a/w tratar./y"], 0),
      (["Si/w la/w sesión/w", "no/w se/w celebra/y"], 0), (["en/w la/w fecha/w", "prevista,/y"], 1),
      (["se/w convoca/w", "de/w nuevo/y"], 0), (["de/w la/w misma/w", "forma/y"], 1),
      (["dentro/w de/w los/w", "3/y días/y naturales/w"], 0), (["siguientes./y"], 1),
      (["Y/w la/w sesión/w se/w", "hace/w en/w el/w"], 0), (["mismo/y edificio./y"], 1)]
raw = [(A.lines(s), lr) for s, lr in BL]; out = []
for k, (ls, lr) in enumerate(raw):
    st = ls[0][0][2]; en = (raw[k + 1][0][0][0][2] - 0.06) if k + 1 < len(raw) else FIN
    arriba = any(a - 0.05 <= st < b for _, a, b in FONDOS)
    if arriba: assert any(a - 0.05 <= st and en <= b + 0.1 for _, a, b in FONDOS), ("bloque arriba sin imagen", st, en)
    assert not (arriba and UNO["start"] < en and st < UNO["end"]), ("arriba durante 1 behind", st)
    b = {"start": round(st, 2), "end": round(en, 2), "size": 135, "lines": ls,
         "safe": TOP if arriba else LOW, "y": 338 if arriba else 1290}
    if lr: b["enter"] = "lr"
    out.append(b)
json.dump({"blocks": out}, open(f"{P}/bere.json", "w"), indent=1, ensure_ascii=False)
for b in out: print(f"{b['start']:5.2f}-{b['end']:5.2f}", "ARRIBA" if b["safe"] == TOP else "abajo ", b.get("enter", "  "),
                    " / ".join(" ".join(t for t, c, a in l) for l in b["lines"]))
bgs = []
for i, (n, a, z) in enumerate(FONDOS):
    im = np.asarray(Image.open(f"{P}/img/{n}.jpg").convert("RGB")).astype(np.float32); h = im.shape[0]; y = np.arange(h) / h
    k = np.where(y < 0.5, 0.45, np.where(y < 0.75, 0.45 + 0.55 * (y - 0.5) / 0.25, 1.0))[:, None, None]
    Image.fromarray((im * k).clip(0, 255).astype(np.uint8)).save(f"{P}/img/{n}_osc.jpg", quality=95)
    N = int((z - a + 0.6) * 30)
    os.system(f"ffmpeg -v error -y -loop 1 -i {P}/img/{n}_osc.jpg -vf \"scale=2160:2160,zoompan=z='1+0.07*on/{N}':x='iw/2-(iw/zoom/2)':"
              f"y='ih/2-(ih/zoom/2)':d=1:s=1080x1080:fps=30,eq=saturation=0.92,gblur=sigma=1.2,pad=1080:1920:0:0,format=yuv420p\" "
              f"-frames:v {N} -c:v libx264 -crf 16 {P}/img/bg1_{i}.mp4")
    bgs.append({"video": f"img/bg1_{i}.mp4", "start": a, "end": z, "fade": 0.3, "fade_y": [820, 1100]})
json.dump({"overlays": [UNO], "backgrounds": bgs}, open(f"{P}/fondos1.json", "w"), indent=1)
