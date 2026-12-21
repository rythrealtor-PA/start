"""V1 (ascensor privado averiado = área común). Bere amarillo + blanco, sin cortes (negro desde 36.97 s).
Fondo al inicio: ascensor averiado. 1 behind: lupa sobre documentos en "Revisamos el reglamento interno"."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
TOP, LOW = [160, 245, 920, 430], [160, 1160, 920, 1420]
def uno(img, a, b): return {"style": "3-one-behind", "start": a, "end": b, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
    "lines": [{"image": f"img/{img}.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
V = 1; A = Armador(f"{P}/palabras1.json"); FIN = 36.90
FONDOS = [("v1_ascensor", 0.00, 7.38)]
UNO = uno("contrato", 22.48, 25.20)
BL = [(["Esta/w semana/w recibí/w", "a/w una/w persona/y"], 0), (["que/w vivía/w en/w", "un/w edificio/y"], 1),
      (["y/w el/w ascensor/y iba/w", "directo/w a/w su/w departamento/y"], 0), (["y/w el/w ascensor/w", "estaba/w averiado/y"], 1),
      (["y/w los/w demás/w", "departamentos/y"], 0), (["tenían/w un/w", "ascensor/w común./y"], 1),
      (["Sucede/w que/w no/y querían/w", "reparar/y el/w ascensor/w"], 0), (["porque/w evidentemente/w", "no/y les/w toca,/y"], 1),
      (["porque/w evidentemente/w", "no/w les/w incomoda/y"], 0), (["y/w porque/w pareciera/w que/w", "si/w no/w te/w pasa/y"], 1),
      (["no/w me/w corresponde./y"], 0), (["Revisamos/w el/w", "reglamento/y interno/y"], 1),
      (["y/w efectivamente/w", "ese/w ascensor/w privado/y"], 0), (["aparentemente/w también/w", "estaba/w considerado/w"], 1),
      (["como/w área/y común./y"], 0), (["Eso/w significa/w que/w", "todos/y los/w propietarios/y"], 1),
      (["y/w el/w presidente/y", "de/w esa/w junta/w"], 0), (["tienen/w la/w obligación/y", "de/w contribuir/y"], 1),
      (["a/w esa/w reparación./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
