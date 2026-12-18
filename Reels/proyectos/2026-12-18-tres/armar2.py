"""V2 (renunciar a la junta). Bere edit amarillo + blanco, sin cortes (negro desde 21.4 s).
Fondo al inicio: sala de reuniones ("renunciar a la junta de propietarios"). 1 behind: carta ("mandan una carta renunciando")."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]
def uno(img, a, b): return {"style": "3-one-behind", "start": a, "end": b, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
    "lines": [{"image": f"img/{img}.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
V = 2; A = Armador(f"{P}/palabras2.json"); FIN = 21.35
FONDOS = [("v1_sala", 0.00, 4.80)]
UNO = uno("v1_carta", 6.98, 9.56)
BL = [(["Puedes/w renunciar/y", "a/w la/w junta/w"], 0), (["de/w propietarios,/y"], 1), (["pero/w sigues/w", "obligado/y a/w pagar/y"], 0),
      (["las/w cuotas/y"], 1), (["y/w a/w cumplir/w", "sus/w acuerdos./y"], 0), (["Hay/w propietarios/y", "que/w molestos/y"], 1),
      (["mandan/w una/w carta/y", "renunciando/y"], 0), (["a/w la/w junta/w", "y/w dejan/w de/w pagar./y"], 1),
      (["El/w reglamento/w de/w", "la/w ley/w permite/w"], 0), (["la/w renuncia,/y"], 1), (["pero/w dice/w que/w", "no/y libera/y"], 0),
      (["al/w propietario/y"], 1), (["de/w las/w obligaciones/y", "comunes/w"], 0),
      (["ni/w del/w cumplimiento/y", "de/w los/w acuerdos./y"], 1), (["Y/w si/w cambias/w", "de/w opinión,/y"], 0),
      (["puedes/w volver./y"], 1), (["La/w norma/w dice/w", "que/w la/w admisión/y"], 0), (["siempre/y está/w", "abierta./y"], 1)]
exec(open(f"{P}/cuerpo.py").read())
