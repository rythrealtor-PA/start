"""V3 (vecino con minuta no inscrita). Bere edit amarillo + blanco, sin cortes. Imágenes del usuario:
minuta (fondo al inicio), tribunal (fondo en "El Tribunal Registral…"), registro ("1 behind" en "Registros Públicos
califica el acta…") y padrón (fondo al final). "Su vecino" y "Un titular inscrito que vote" verificados con 2 modelos."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__)); A = Armador(f"{P}/palabras3.json"); V = 3
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]; FIN = 33.15
FONDOS = [("v3_minuta", 0.00, 4.14), ("v3_tribunal", 6.40, 10.24), ("v3_padron", 28.22, FIN)]
UNO = {"style": "3-one-behind", "start": 14.50, "end": 18.02, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
       "lines": [{"image": "img/v3_registro.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
BL = [(["Su/w vecino/w compró/y", "hace/w un/w año/w"], 0), (["con/w una/w minuta,/y"], 1),
      (["pero/w nunca/w", "inscribió/y su/w compra./y"], 0), (["Para/w el/w quórum/y", "de/w la/w Junta,/w"], 1),
      (["no/y cuenta./y"], 0), (["El/w Tribunal/y", "Registral/y lo/w fijó/w"], 1), (["en/w un/w precedente/y"], 0),
      (["de/w observanza/y", "obligatoria./y"], 1), (["Para/w el/w quórum,/w solo/w", "se/w cuentan/w los/w"], 0),
      (["propietarios/y que/w tienen/w", "dominio/y inscrito./y"], 1), (["Registros/y Públicos/y", "califica/w el/w acta/w"], 0),
      (["con/w lo/w que/w dice/w", "la/w partida./y"], 1), (["Si/w ahí/w sigue/w", "figurando/w el/w vendedor,/y"], 0),
      (["el/w comprador/y", "no/w aparece./y"], 1), (["Lo/w mismo/w pasa/w con/w", "el/w propietario/w"], 0),
      (["que/w falleció/y", "y/w su/w sucesión,/y"], 1), (["si/w no/w está/w", "inscrita./y"], 0),
      (["Un/w titular/w", "inscrito/y que/w vote./y"], 1), (["El/w padrón/y de/w la/w", "Junta/w se/w arma/w por/w"], 0),
      (["titularidad/y registral/y"], 1), (["partida/y por/w partida./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
