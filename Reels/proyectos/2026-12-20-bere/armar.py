"""Video 12-20 (presidente de la junta debe ser propietario). Bere edit amarillo + blanco, sin cortes (negro desde 39.27 s).
Fondo al inicio: sala de juntas ("no puede ser presidente en una junta de propietarios").
Fondo al final: archivo registral ("poder debidamente inscrito en los registros públicos"). Sin 1 behind."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]
V = ""; A = Armador(f"{P}/palabras.json"); FIN = 39.20
FONDOS = [("v1_sala", 0.00, 8.70), ("v3_registro", 32.80, 39.20)]
UNO = None
BL = [(["Una/w persona/w de/w", "confianza,/y"], 0), (["el/w hijo/y que/w administra/w", "el/w departamento/y"], 1),
      (["o/w el/w cónyuge/y"], 0), (["que/w no/w figura/w", "en/w la/w partida/y"], 1), (["no/y puede/w ser/w", "presidente/y"], 0),
      (["en/w una/w junta/w", "de/w propietarios./y"], 1), (["El/w reglamento/w de/w", "la/w ley/w de/w"], 0),
      (["propiedad/y horizontal/y", "dice/w que/w"], 1), (["la/w junta/w está/w formada/w", "por/w los/w propietarios/y"], 0),
      (["y/w que/w la/w preside/y", "una/w de/w sus/w miembros./y"], 1), (["Miembro/y de/w la/w junta/w", "es/w quien/w figura/w"], 0),
      (["como/w propietario./y"], 1), (["Elegir/w a/w quien/w vive/y", "en/w el/w departamento/w"], 0),
      (["o/w lo/w administra/y"], 1), (["y/w no/w a/w quien/w figura/w", "en/w la/w partida/y"], 0),
      (["es/w una/w de/w las/w", "observaciones/y más/w frecuentes/y"], 1), (["que/w hacen/w los/w", "registradores./y"], 0),
      (["Esa/w persona/w puede/w ir/w", "a/w la/w sesión/y"], 1), (["con/w un/w poder/y", "escrito/w por/w el/w propietario,/y"], 0),
      (["pero/w no/y puede/w", "presidir/y la/w junta./w"], 1), (["Eso/w le/w corresponde/w", "a/w un/w propietario,/y"], 0),
      (["salvo/y que/w tenga/w", "un/w poder/y"], 1), (["debidamente/w inscrito/y"], 0),
      (["en/w los/w registros/y", "públicos/y"], 1), (["y/w con/w esas/w", "facultades./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
