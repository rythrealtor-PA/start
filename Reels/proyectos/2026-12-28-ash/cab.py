# Cabecera común (Ashwood 12-28). Subtítulos abajo (LOW); mientras está la pizarra del V1 van arriba de la cabeza (SUBA).
import json, os
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
LOW, SUBA = [160, 1160, 920, 1420], [160, 430, 920, 600]
PIZ = None
def uno(img, a, b): return {"style": "3-one-behind", "start": a, "end": b, "overlap": 100, "min_top": 245, "in": 0.35, "out": 0.3,
    "lines": [{"image": f"img/{img}.jpg", "width": 720, "height": 330, "border": 0, "radius": 30, "rotate": -3, "shadow": 0.45}]}
def titulo(text, big, end, pulse): return {"text": text, "big": big, "start": 0.0, "end": end, "y": 520, "size": 170, "size_small": 66,
    "max_w": 670, "grad": ["#0E9C8C", "#B8FFF1"], "pulses": [pulse], "drop": 120}
