"""V2 (convocatoria con el 25% si no hay presidente inscrito). Bere amarillo + blanco, sin cortes (negro desde 38.47 s).
Fondo al inicio: tablero de avisos junto al ascensor (convocatoria). 1 behind: Tribunal en "precedente ... del Tribunal Constitucional"."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]
def uno(img, a, b): return {"style": "3-one-behind", "start": a, "end": b, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
    "lines": [{"image": f"img/{img}.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
V = 2; A = Armador(f"{P}/palabras2.json"); FIN = 38.40
FONDOS = [("v1_avisos", 0.00, 7.66)]
UNO = uno("v3_tribunal", 8.92, 11.58)
BL = [(["Si/w tu/w edificio/w no/y tiene/w", "presidente/y inscrito/y"], 0), (["con/w mandato/w vigente,/y"], 1),
      (["los/w propietarios/w", "que/w sumen/w el/w 25%/y"], 0), (["de/w las/w participaciones/y"], 1),
      (["convocan/y a/w la/w Junta./y"], 0), (["Eso/w lo/w dice/w", "un/w precedente/y"], 1),
      (["de/w observancia/w", "obligatoria/y"], 0), (["del/w Tribunal/y", "Constitucional./y"], 1),
      (["El/w 25%/y se/w cuenta/w", "en/w porcentajes/w"], 0), (["de/w participación/y", "sobre/w los/w bienes/w comunes./y"], 1),
      (["Esa/w convocatoria/w", "sirve/w para/w cualquier/w tema/y"], 0), (["que/w se/w ponga/w", "en/w agenda./y"], 1),
      (["Elegir/w directiva,/y"], 0), (["aprobar/w el/w presupuesto/y"], 1), (["o/w modificar/w el/w", "reglamento/y interno./y"], 0),
      (["Antes/w de/w convocar,/y", "se/w lee/w el/w reglamento/w interno./w"], 1),
      (["Si/w le/w da/w la/w convocatoria/w", "a/w otro/w órgano,/y"], 0), (["como/w un/w comité/y electoral,/y", "por/w ejemplo,/w"], 1),
      (["la/w convocatoria/w la/w hace/w", "ese/w órgano./y"], 0), (["Cualquier/w otro/w tipo/w", "de/w convocatoria/w"], 1),
      (["no/y tiene/w validez./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
