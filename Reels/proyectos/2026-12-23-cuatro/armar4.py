"""V4 (se cae un pedazo de fachada: responde la Junta). Bere amarillo + blanco, sin cortes (negro desde 42.87 s).
Fondo al inicio: fachada dañada con un pedazo caído en la vereda. 1 behind: documentos con lupa en "contratos de mantenimiento, informes técnicos"."""
exec(open(__file__.replace("armar4.py", "cab.py")).read())
TOP = [160, 240, 920, 405]  # la cabeza llega a y≈418
MMY = 220  # lámpara encendida arriba: el recorte ignora todo sobre y=220
V = 4; A = Armador(f"{P}/palabras4.json"); FIN = 42.80
FONDOS = [("v4_fachada", 0.00, 8.38)]
UNO = uno("documento", 32.62, 35.90)
BL = [(["Si/w por/w falta/w", "de/w mantenimiento/y"], 0), (["se/w cae/w un/w pedazo/w", "de/w la/w fachada/y"], 1),
      (["del/w edificio/w", "y/w lastima/y a/w alguien/w"], 0), (["que/w está/w pasando/w", "por/w la/w vereda,/y"], 1),
      (["responde/w el/w dueño/y", "del/w edificio,/w"], 0),
      (["en/w este/w caso/w la/w Junta/y", "de/w Propietarios./y"], 1),
      (["En/w las/w áreas/w comunes/y", "los/w dueños/w son/w todos/y"], 0), (["los/w propietarios/y"], 1),
      (["y/w eso/w lo/w dice/w", "el/w Código/y Civil./y"], 0),
      (["El/w dueño/w de/w un/w edificio/w", "responde/y por/w el/w daño/w"], 1), (["que/w cause/w su/w caída,/y"], 0),
      (["si/w viene/w de/w una/w falta/w", "de/w conservación/y"], 1), (["o/w de/w construcción./y"], 0),
      (["Muros/y exteriores,/y", "los/w techos,/y"], 1), (["la/w estructura/y", "son/w bienes/w comunes./w"], 0),
      (["Su/w mantenimiento/w", "es/w obligatorio/y"], 1), (["y/w se/w paga/w con/w", "el/w gasto/y común./y"], 0),
      (["La/w defensa/y de/w la/w Junta/w", "frente/w a/w ese/w reclamo/w"], 1),
      (["es/w demostrar/w que/w", "conservó/y el/w edificio,/w"], 0),
      (["contratos/y de/w mantenimiento,/w"], 1), (["informes/y técnicos,/y"], 0), (["comprobantes./y"], 1),
      (["Una/w fachada/w que/w lleva/w", "años/w de/w años/w"], 0), (["sin/w mantenimiento/y"], 1),
      (["llega/w al/w juicio/w", "sin/w esa/w defensa./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
