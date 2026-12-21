"""V2 (limpieza y mantenimiento son obligatorios). Bere amarillo + blanco, sin cortes (negro desde 26.83 s).
Fondo al inicio: limpieza de áreas comunes. 1 behind: reparación en "reparar o reponer lo que se malogra"."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]
def uno(img, a, b): return {"style": "3-one-behind", "start": a, "end": b, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
    "lines": [{"image": f"img/{img}.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
V = 2; A = Armador(f"{P}/palabras2.json"); FIN = 26.78
FONDOS = [("v2_limpieza", 0.00, 6.52)]
UNO = uno("v2_reparar", 15.60, 18.46)
BL = [(["Si/w tu/w junta/w quita/w", "la/w limpieza/y"], 0), (["o/w el/w mantenimiento/y", "de/w las/w áreas/w comunes/y"], 1),
      (["para/w bajar/y", "la/w cuota,/y"], 0), (["ese/w acuerdo/w va/w", "en/w contra/y de/w la/w norma./y"], 1),
      (["El/w reglamento/w de/w", "la/w ley/w lo/w dice/w así./w"], 0), (["La/w limpieza,/y", "la/w conservación/y"], 1),
      (["y/w el/w mantenimiento/y", "de/w las/w áreas/w"], 0), (["e/w instalaciones/w", "comunes/y"], 1),
      (["son/w obligatorios/y", "en/w todo/w el/w edificio./w"], 0), (["Eso/w incluye/w", "reparar/y o/w reponer/y"], 1),
      (["lo/w que/w se/w malogra./y"], 0), (["Los/w demás/w servicios/w", "como/w la/w vigilancia,/y"], 1),
      (["la/w jardinería/y", "o/w la/w portería/y"], 0), (["los/w decide/w", "la/w junta./y"], 1),
      (["Una/w vez/w acordados,/w"], 0), (["también/w se/w vuelven/w", "obligatorios./y"], 1)]
exec(open(f"{P}/cuerpo.py").read())
