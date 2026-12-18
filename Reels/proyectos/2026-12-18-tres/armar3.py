"""V3 (presidente con mandato vencido). Bere edit amarillo + blanco, sin cortes (sin negro al final).
Fondo al inicio: calendario ("se inscribió en el 2016 por dos años… vencido"). 1 behind: tribunal ("el Tribunal Registral").
"la ley 27 .157" → se muestra "27157"."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]
def uno(img, a, b): return {"style": "3-one-behind", "start": a, "end": b, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
    "lines": [{"image": f"img/{img}.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
V = 3; A = Armador(f"{P}/palabras3.json"); FIN = 35.80
FONDOS = [("v1_agenda", 0.00, 7.62)]
UNO = uno("v3_tribunal", 27.88, 31.86)
BL = [(["El/w presidente/y de/w", "tu/w junta/w"], 0), (["se/w inscribió/y", "en/w el/w 2016/y"], 1), (["por/w dos/y años,/y"], 0),
      (["sigue/w figurando/w", "en/w registros/y públicos/y"], 1), (["y/w su/w mandato/w", "está/w vencido./y"], 0),
      (["El/w asiento/w sigue/w", "publicado/y"], 1), (["en/w la/w partida,/y"], 0), (["el/w periodo/w terminó/w", "en/w el/w 2018./y"], 1),
      (["Para/w representar/y", "a/w la/w junta/w"], 0), (["en/w un/w juicio,/y", "por/w ejemplo,/w"], 1),
      (["la/w ley/y 27/y=27157"], 0), (["exige/w el/w acta/y", "de/w su/w nombramiento/w"], 1), (["inscrita./y"], 0),
      (["Con/w el/w periodo/w", "vencido,/y"], 1), (["esa/w representación/y", "queda/w expuesta/y"], 0), (["a/w que/w la/w", "discutan./y"], 1),
      (["Lo/w que/w conserva/w", "es/w la/w facultad/y"], 0), (["de/w convocar/y", "a/w la/w junta/w"], 1),
      (["para/w elegir/w nuevo/w", "presidente/y"], 0), (["o/w a/w la/w", "nueva/w directiva./y"], 1),
      (["Así/w lo/w fijó/w", "el/w Tribunal/y Registral/y"], 0), (["en/w un/w precedente/y"], 1), (["de/w observancia/w", "obligatoria/y"], 0),
      (["y/w en/w esa/w sesión/w", "la/w agenda/y"], 1), (["se/w limita/y a/w", "la/w elección./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
