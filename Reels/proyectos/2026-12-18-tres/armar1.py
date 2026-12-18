"""V1 (cargos de la directiva). Bere edit amarillo + blanco, sin cortes (negro desde 51.63 s).
Fondo al inicio: libro de leyes ("Si el reglamento interno…"). 1 behind: archivo de Registros ("Registros públicos observó el acta")."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]
def uno(img, a, b): return {"style": "3-one-behind", "start": a, "end": b, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
    "lines": [{"image": f"img/{img}.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
V = 1; A = Armador(f"{P}/palabras1.json"); FIN = 51.60
FONDOS = [("v1_ley", 0.00, 5.24)]
UNO = uno("v3_registro", 30.82, 32.74)
BL = [(["Si/w el/w reglamento/y", "interno/y del/w edificio/w"], 0), (["no/w tiene/w el/w", "cargo/w de/w tesorero/y"], 1),
      (["ni/w de/w vocal,/y"], 0), (["elegir/w un/w tesorero/y", "o/w un/w vocal/y"], 1), (["le/w cuesta/w a/w", "tu/w acta/y"], 0),
      (["una/w observación/y", "en/w registros./y"], 1), (["El/w reglamento/w de/w", "la/w ley/w de/w"], 0),
      (["propiedad/y horizontal/y", "dice/w que/w"], 1), (["la/w directiva/y existe/w", "cuando/w el/w reglamento/w"], 0),
      (["interno/w la/w crea/y"], 1), (["y/w que/w el/w reglamento/w", "interno/w fija/y"], 0),
      (["su/w composición/y", "y/w sus/w funciones./y"], 1), (["Un/w caso/w real,/y"], 0),
      (["el/w reglamento/w interno/w", "decía/w presidente,/y"], 1), (["secretario/y", "y/w tesorero./y"], 0),
      (["El/w acta/w eligió/w", "presidente,/y"], 1), (["vicepresidente,/y"], 0), (["secretario,/y", "tesorero,/y"], 1),
      (["fiscal/y y/w", "dos/y vocales./y"], 0), (["Registros/y públicos/y", "observó/w el/w acta./y"], 1),
      (["La/w elección/w se/w hace/w", "con/w los/w cargos/y"], 0), (["que/w tiene/w el/w", "reglamento/y interno./y"], 1),
      (["Para/w agregar/w", "un/w cargo,/y"], 0), (["primero/w se/w tiene/w", "que/w elegir/y"], 1), (["a/w la/w directiva,/y"], 0),
      (["modificar/y el/w", "reglamento/y interno,/w"], 1), (["agregar/w el/w cargo,/y"], 0),
      (["el/w procedimiento/y", "de/w elección,/w"], 1), (["las/w funciones/y"], 0), (["y/w recién/w ahí,/y"], 1),
      (["en/w otra/w", "convocatoria,/y"], 0), (["se/w podría/w elegir/w", "a/w una/w nueva/w"], 1),
      (["directiva/y bajo/w esta/w", "composición./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
