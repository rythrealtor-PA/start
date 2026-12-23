"""V1 (mancha de humedad en el 402: quién paga). Bere amarillo + blanco, sin cortes (negro desde 37.70 s).
Fondo al inicio: mancha de humedad en el techo. 1 behind: tubería en "la montante, la tubería que sirve a varios departamentos"."""
exec(open(__file__.replace("armar1.py", "cab.py")).read())
TOP = [160, 240, 920, 394]  # la cabeza llega a y≈404
V = 1; A = Armador(f"{P}/palabras1.json"); FIN = 37.63
FONDOS = [("v1_humedad", 0.00, 6.54)]
UNO = uno("v2_reparar", 7.85, 10.55)
BL = [(["Aparece/w una/w mancha/y", "de/w humedad/y"], 0), (["en/w el/w techo/w del/w 402./y"], 1),
      (["¿Quién/w paga/w", "la/w reparación?/y"], 0), (["Lo/w decide/w", "lo/w que/w falló./y"], 1),
      (["Si/w falló/w", "la/w montante,/y"], 0), (["la/w tubería/y que/w sirve/w", "a/w varios/w departamentos,/w"], 1),
      (["es/w un/w bien/w común./y"], 0), (["Paga/w la/w Junta/y", "como/w gasto/w común./y"], 1),
      (["Si/w falló/w el/w ramal/y", "propio/w del/w 502/y"], 0), (["o/w su/w ducha,/y"], 1),
      (["responde/w el/w 502/y", "por/w el/w 402./w"], 0), (["El/w reglamento/w de/w la/w ley/w", "de/w propiedad/y horizontal/y"], 1),
      (["dice/w que/w cada/w ocupante/y", "responde/w por/w los/w daños/y"], 0), (["que/w cause/w", "a/w los/w demás,/w"], 1),
      (["ya/w sea/w por/w acción,/y"], 0), (["omisión/y o/w negligencia./y"], 1),
      (["El/w origen/w se/w determina/w", "con/w un/w informe/y técnico./y"], 0),
      (["La/w administración/y participa/w", "desde/w el/w inicio/w"], 1),
      (["porque/w entre/w sus/w funciones/w", "está/w velar/y por/w"], 0), (["las/w instalaciones/y comunes./y"], 1)]
exec(open(f"{P}/cuerpo.py").read())
