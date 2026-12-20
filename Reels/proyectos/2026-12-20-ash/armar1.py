"""V1 (3 preguntas sobre el estado de la casa). Fondos: cabaña al inicio; casa con techo visible en "how old is the roof?"."""
import json, os
from PIL import Image
import numpy as np
from comun import Armador
P = os.path.dirname(os.path.abspath(__file__))
V = 1; A = Armador(f"{P}/palabras1.json"); FIN = 44.86
FONDOS = [("cabana", 0.00, 8.00), ("casa_techo", 17.24, 25.74)]
BL = [(["Last/w week,/w my/w", "friend/w Tom/y asked/w me,/w"], 0), (["Hey,/w bud,/w I'm/w looking/w", "for/w a/w house/y"], 1),
      (["and/w I/w really/w like/w", "this/w one,/y"], 0), (["but/w I/w want/w to/w know/w", "if/w the/w house/w"], 1),
      (["will/w fall/y down/y"], 0), (["in/w the/w next/w", "five/y or/w 10/y years./w"], 1),
      (["I/w know/w you're/w", "on/w=in real/y estate,/y"], 0), (["so/w what/w questions/y", "would/w I/w ask?/w"], 1),
      (["I/w told/w him,/w", "don't/w worry,/w Tommy./y"], 0), (["The/w first/w three/y", "questions/y I/w ask/w"], 1),
      (["to/w know/w more/w", "about/w the/w house,/w"], 0), (["the/w condition/y", "of/w the/w house,/w"], 1),
      (["is/w how/w old/y", "is/w the/w roof?/y"], 0), (["It's/w a/w classic/y", "question/w"], 1),
      (["and/w everybody/w needs/w", "to/w know/w that/w"], 0), (["roofs/y last/w from/w", "15/y to/w 30/y years,/w"], 1),
      (["even/w more/w depending/w", "on/w the/w material./y"], 0), (["Second/y question/w is/w", "how/w old/y is/w the/w house?/y"], 1),
      (["And/w has/w the/w owner/w", "made/w any/w recent/w renovation?/y"], 0), (["And/w the/w third/y question/w", "I/w will/w ask/w is,/w"], 1),
      (["are/w the/w owners/w", "aware/w of/w any/w"], 0), (["major/w structural/y issues/y"], 1), (["or/w previous/w repairs?/y"], 0),
      (["You/w can/w ask/w", "these/w questions/w"], 1), (["either/w to/w the/w owner/y"], 0),
      (["or/w the/w listing/y agent/y", "of/w the/w house./w"], 1), (["And/w these/w are/w just/w", "basic/y questions,/w"], 0),
      (["so/w you/w don't/w", "forget/y to/w ask/w them./w"], 1)]
exec(open(f"{P}/cuerpo.py").read())
