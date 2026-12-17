"""V2 (jardín → estacionamiento). Bere edit amarillo + blanco, sin cortes (negro desde 35.37 s).
Imágenes del usuario: jardín (fondo al inicio y cuando repite "convertir un jardín en estacionamiento"),
reparar (fondo en "las de conservación o mantenimiento, como por ejemplo reparar") y pintar ("1 behind" en "pintar")."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__)); A = Armador(f"{P}/palabras2.json"); V = 2
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]; FIN = 35.30
FONDOS = [("v2_jardin", 0.00, 6.46), ("v2_reparar", 10.22, 13.92), ("v2_jardin", 25.98, 29.22)]
UNO = {"style": "3-one-behind", "start": 13.96, "end": 16.86, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
       "lines": [{"image": "img/v2_pintar.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
BL = [(["Convertir/w el/w jardín/y", "del/w edificio/w"], 0), (["en/w estacionamiento/y"], 1),
      (["no/w se/w aprueba/w con/w", "mayoría/y simple./y"], 0), (["Necesita/w mayoría/y", "calificada./y"], 1),
      (["El/w reglamento/w de/w", "la/w ley/w distingue/y"], 0), (["dos/y tipos/y de/w obras/w", "en/w áreas/w comunes./y"], 1),
      (["Las/w de/w conservación/y", "o/w mantenimiento,/y"], 0), (["como/w por/w ejemplo/w", "reparar,/y"], 1),
      (["pintar,/y"], 0), (["eso/w se/w aprueba/w con/w", "mayoría/y simple./y"], 1),
      (["Que/w modifican/y o/w", "limitan/y el/w uso/w"], 0), (["de/w un/w área/w común/w", "necesitan/w"], 1),
      (["mayoría/y calificada./y"], 0), (["Tu/w reglamento/w interno/w", "no/w fija/w esa/w mayoría,/y"], 1),
      (["son/w dos/y tercios/y", "de/w las/w participaciones./y"], 0),
      (["Convertir/w un/w jardín/y", "en/w estacionamiento/y"], 1), (["cambia/w su/w uso,/y"], 0),
      (["por/w eso/w va/w con/w", "mayoría/y calificada/y"], 1), (["y/w la/w obra/w necesita/w", "licencia/y"], 0),
      (["antes/w de/w empezar./y"], 1)]
exec(open(f"{P}/cuerpo.py").read())
