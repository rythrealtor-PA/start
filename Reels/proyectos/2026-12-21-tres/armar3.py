"""V3 (inhabilitados por deuda y el único propietario hábil). Bere amarillo + blanco, sin cortes (negro desde 32.60 s).
Fondo al inicio: cuotas impagas / sin quórum. 1 behind: padrón en "Queda inhabilitado el que debe tres o más cuotas"."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]
def uno(img, a, b): return {"style": "3-one-behind", "start": a, "end": b, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
    "lines": [{"image": f"img/{img}.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
V = 3; A = Armador(f"{P}/palabras3.json"); FIN = 32.55
FONDOS = [("v3_cuotas", 0.00, 4.98)]
UNO = uno("v3_padron", 9.42, 12.90)
BL = [(["Todos/w tus/w vecinos/w", "deben/y cuotas/y"], 0), (["y/w dicen/w que/w", "sin/w quórum/y"], 1),
      (["el/w edificio/w no/y puede/w", "decidir/w nada./y"], 0), (["Si/w tú/w eres/w el/w único/y", "que/w está/w al/w día,/y"], 1),
      (["la/w norma/w dice/w que/w", "asumes/w las/w funciones/y"], 0), (["de/w la/w junta./y"], 1),
      (["Queda/w inhabilitado/y", "el/w que/w debe/w"], 0), (["tres/y o/w más/w cuotas/w", "ordinarias/y"], 1),
      (["o/w una/w cuota/w", "extraordinaria/y"], 0), (["al/w momento/w de/w", "la/w convocatoria./y"], 1),
      (["El/w inhabilitado/w puede/w", "ir/w a/w la/w sesión/y"], 0), (["y/w hablar,/y", "pero/w no/y vota/y"], 1),
      (["y/w no/w cuenta/w", "para/w el/w quórum./y"], 0), (["Si/w solo/w queda/w", "un/w propietario/w hábil,/y"], 1),
      (["el/w reglamento/w de/w la/w ley/w", "dice/w que/w asume/w"], 0), (["las/w funciones/y", "de/w la/w junta./w"], 1),
      (["Y/w estas/w funciones/w van/w", "en/w todo/w lo/w que/w"], 0), (["le/w sea/w aplicable./y"], 1),
      (["Y/w el/w inhabilitado/w", "recupera/y su/w voto/y"], 0), (["cuando/w paga/y", "lo/w que/w debe./y"], 1)]
exec(open(f"{P}/cuerpo.py").read())
