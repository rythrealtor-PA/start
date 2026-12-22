"""V1 (compra en planos: no denuncies, vía civil). Bere amarillo + blanco, sin cortes (negro desde 42.07 s).
Fondo al inicio: obra en construcción. 1 behind: martillo de juez en "la vía correcta es la vía civil".
Correcciones: "la hora" -> OBRA (dice "la obra no avanza"); "Indecopy" -> INDECOPI."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]
def uno(img, a, b): return {"style": "3-one-behind", "start": a, "end": b, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
    "lines": [{"image": f"img/{img}.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
TOP = [160, 240, 920, 392]  # en este video la cabeza llega a y≈400
V = 1; A = Armador(f"{P}/palabras1.json"); FIN = 42.00
FONDOS = [("obra", 0.00, 6.90)]
UNO = uno("ley", 31.18, 33.80)
BL = [(["Si/w compras/w un/w", "departamento/w en/w planos/y"], 0), (["y/w la/w hora/y=OBRA no/w avanza/y"], 1),
      (["y/w sospechas/w o/w sabes/w", "que/w hay/w algún/w problema/y"], 0), (["con/w la/w constructora/y"], 1),
      (["y/w además/w ese/w terreno/w", "está/w en/w fideicomiso/y"], 0), (["o/w en/w hipoteca,/y"], 1),
      (["te/w voy/w a/w dar/w", "un/w consejo/y"], 0), (["que/w vale/w mucho/w dinero./y"], 1),
      (["No/y pierdas/w tiempo/w", "denunciando,/y"], 0), (["no/w es/w el/w momento./y"], 1),
      (["La/w mayoría/w de/w denuncias/w", "son/w por/w estafa,/y"], 0), (["por/w ejemplo,/w y/w estas/w", "suelen/w ser/w archivadas/y"], 1),
      (["porque/w no/w están/w", "debidamente/w planteadas/y"], 0), (["o/w porque/w no/w cumple/w", "el/w tipo/y penal./y"], 1),
      (["Y/w lo/w segundo,/w", "Indecopy/y=INDECOPI"], 0), (["es/w una/w vía/w que/w", "es/w buena/y"], 1),
      (["en/w muchos/w casos,/w"], 0), (["pero/w para/w estos/w", "incumplimientos/y de/w contrato,/y"], 1),
      (["la/w vía/w correcta/w", "es/w la/w vía/w civil/y"], 0), (["y/w en/w la/w gran/w mayoría/w", "de/w casos/w"], 1),
      (["corres/w contra/w", "el/w tiempo./y"], 0), (["Así/w que/w recuerda/w", "que/w este/w consejo/y"], 1),
      (["puede/w librarte/w", "de/w muchos/w problemas./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
