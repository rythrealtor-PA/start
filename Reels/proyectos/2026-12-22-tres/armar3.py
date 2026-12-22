"""V3 (pozo de luz techado = bien común). Bere amarillo + blanco, sin cortes (negro desde 33.27 s).
Fondo al inicio: pozo de luz techado. 1 behind: libro de la ley + martillo en "Prohíbe a cualquier ocupante hacer obras"."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]
def uno(img, a, b): return {"style": "3-one-behind", "start": a, "end": b, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
    "lines": [{"image": f"img/{img}.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
TOP = [160, 240, 920, 405]  # cabeza llega a y≈413
MMY = 220  # lámpara encendida arriba: el recorte ignora todo sobre y=220
V = 3; A = Armador(f"{P}/palabras3.json"); FIN = 33.20
FONDOS = [("v3_pozo", 0.00, 6.80)]
UNO = uno("v1_ley", 15.94, 18.32)
BL = [(["Vecino/w del/w primer/w piso/w", "techó/w el/w pozo/y de/w luz/y"], 0), (["para/w ganar/w", "un/w cuarto./y"], 1),
      (["Si/w ese/w pozo/w", "no/y figura/w"], 0), (["como/w parte/w de/w", "su/w departamento,/y"], 1),
      (["es/w un/w bien/y común./y"], 0), (["El/w reglamento/w de/w la/w ley/w", "de/w propiedad/y horizontal/y"], 1),
      (["considera/w bienes/y comunes/y"], 0), (["los/w patios,/y los/w", "pozos/y de/w luz/w"], 1),
      (["y/w los/w ductos/y", "que/w no/w son/w propios/w"], 0), (["de/w un/w departamento./w"], 1),
      (["Prohíbe/y a/w cualquier/w", "ocupante/w hacer/w obras/y"], 0), (["en/w los/w bienes/w comunes/w", "sin/w la/w aprobación/y"], 1),
      (["previa/w de/w la/w junta./y"], 0), (["Techar/w el/w pozo/y", "le/w quita/w luz/y"], 1),
      (["y/w ventilación/y", "a/w los/w pisos/w de/w arriba./w"], 0), (["Sin/w esa/w aprobación,/y", "la/w obra/w se/w hizo/w"], 1),
      (["sobre/w un/w bien/w", "de/w todos/y los/w propietarios/y"], 0), (["y/w la/w junta/w tiene/w", "derecho/y a/w exigir/w"], 1),
      (["que/w se/w retire./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
