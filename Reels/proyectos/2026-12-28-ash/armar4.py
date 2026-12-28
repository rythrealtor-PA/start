"""V4 (las 4 cosas que mira el lender). Título gancho "before you call a LENDER". 1 behind: bóveda en "your savings".
"if you just change jobs" → "changed"."""
exec(open(__file__.replace("armar4.py", "cab.py")).read())
V = 4; A = Armador(f"{P}/palabras4.json"); FIN = 42.02
TIT = titulo("before you call a lender", "lender", 3.70, 0.56)
UNO = uno("v4_ahorros", 25.75, 28.45)
BL = [(["this/w year,/w let/w me/w", "save/w you/w some/w time/y"], 0), (["because/w I/w see/w this/w", "all/w the/w time./y"], 1),
      (["The/w lender/w is/w going/w", "to/w look/w at/w"], 0), (["four/y things./y"], 1), (["First,/w your/w credit./y"], 0),
      (["Pay/w everything/w", "on/w time/y"], 1), (["and/w don't/w open/w", "new/w cards/y right/w now./w"], 0),
      (["Second,/w your/w debt./y"], 1), (["Car/y payment,/w", "student/y loans,/w"], 0), (["credit/y cards,/w", "all/w of/w that./w"], 1),
      (["It's/w pretty/w obvious,/y"], 0), (["but/w the/w more/w you/w owe/y", "every/w month,/w"], 1),
      (["the/w less/y house/w", "you/w can/w buy./w"], 0), (["And/w third,/w your/w job./y"], 1),
      (["They/w want/w to/w see/w", "usually/w about/w two/y years./y"], 0), (["And/w if/w you/w just/w", "change/y=changed jobs,/y"], 1),
      (["tell/w them/w up/y front./y"], 0), (["Fourth,/w your/w savings./y"], 1), (["Not/w just/w for/w the/w", "down/y payment,/y"], 0),
      (["but/w for/w closing/y", "costs/y too./w"], 1), (["And/w if/w a/w family/y member/y"], 0), (["is/w giving/w you/w", "some/w money,/y"], 1),
      (["don't/w just/w deposit/y it./w"], 0), (["Ask/w the/w lender/w", "how/w to/w do/w it/w"], 1), (["the/w right/y way/y"], 0),
      (["because/w they/w will/w", "ask/w you/w"], 1), (["where/w it/w came/w from./y"], 0), (["And/w once/w you're/w", "approved,/y"], 1),
      (["avoid/w making/w any/w", "large/y purchases/y"], 0), (["with/w a/w credit/y card./y"], 1)]
exec(open(f"{P}/cuerpo.py").read())
