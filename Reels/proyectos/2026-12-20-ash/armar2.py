"""V2 (cacería: 150 yardas de una casa). Fondos: bosque de otoño al inicio; casa en el campo en "within 150 yards of a house"."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
V = 2; A = Armador(f"{P}/palabras2.json"); FIN = 30.40
FONDOS = [("bosque", 0.00, 7.64), ("casa_campo", 12.32, 15.44)]
BL = [(["Imagine/w you/w just/w", "purchased/w a/w land/y"], 0), (["to/w hunt/y with/w", "your/w kids,/y"], 1),
      (["but/w then/w you/w realize/w", "that/w you/w can't/y"], 0), (["even/w hunt/y there./w"], 1),
      (["Pennsylvania/y is/w a/w", "great/w area/w to/w hunt,/y"], 0), (["but/w you/w gotta/w", "follow/w the/w rules/y"], 1),
      (["or/w you/w could/w", "get/w arrested./y"], 0), (["And/w the/w rules/w", "are/w very/w simple./y"], 1),
      (["You/w must/w not/y", "hunt/w within/w"], 0), (["150/y yards/y", "of/w a/w house./w"], 1),
      (["So/w before/w purchasing/w", "a/w property/w for/w hunting,/y"], 0), (["you/w need/w to/w determine/w", "how/w many/w usable/y acres/y"], 1),
      (["you/w actually/w have./w"], 0), (["Good/w realtors/y like/w us/w"], 1), (["draw/w 150-yard/y circles/y"], 0),
      (["around/w nearby/w homes/y", "on/w the/w map/y"], 1), (["to/w show/w buyers/w", "which/w areas/w"], 0),
      (["of/w the/w property/w", "are/w safe/y to/w use/w"], 1), (["for/w hunting./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
