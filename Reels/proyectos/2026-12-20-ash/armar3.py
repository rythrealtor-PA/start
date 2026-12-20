"""V3 (primera casa en Monroe County en 2027). Fondos: Tannersville (Monroe County) al inicio; llaves en "start touring homes"."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
V = 3; A = Armador(f"{P}/palabras3.json"); FIN = 32.64
FONDOS = [("tannersville", 0.00, 5.70), ("llaves", 26.46, 30.32)]
BL = [(["If/w I/w were/w planning/w", "to/w buy/w my/w first/y home/y"], 0), (["in/w Monroe/y County/y", "in/w 2027,/y"], 1),
      (["this/w is/w exactly/y", "what/w I/w would/w do./w"], 0), (["In/w January/y", "I/w would/w check/w my/w credit/y"], 1),
      (["and/w see/w how/w much/w", "I/w have/w saved/y"], 0), (["after/w gifting/w my/w nephew/w", "a/w Nintendo/y Switch/y"], 1),
      (["on/w Christmas./y"], 0), (["Then/w I/w will/w talk/w", "to/w a/w lender/y"], 1),
      (["before/w I/w fall/w in/w love/y", "with/w any/w house./w"], 0), (["Then/w I/w will/w look/w", "at/w some/w programs/y"], 1),
      (["with/w my/w lender,/w"], 0), (["because/w Monroe/y County/y", "has/w one/w that/w can/w help/w"], 1),
      (["with/w up/w to/w $20/y=$20,000"], 0), (["and/w there/w is/w also/w", "the/w USDA/y"], 1),
      (["with/w zero/y money/y down/y", "in/w some/w areas./w"], 0), (["And/w only/w then/w", "I/w will/w start/w"], 1),
      (["touring/y homes./y"], 0), (["Most/w people/w do/w", "this/w backwards/y"], 1), (["so/w follow/y me/w", "for/w more/w tips./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
