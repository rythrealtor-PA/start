"""V3 (si no está en la convocatoria, no se vota). Bere amarillo + blanco, sin cortes (negro desde 33.57 s).
Fondo al inicio: aviso de convocatoria en el tablero del edificio. 1 behind: calendario y reloj en "el día, la hora, el lugar"."""
exec(open(__file__.replace("armar3.py", "cab.py")).read())
V = 3; A = Armador(f"{P}/palabras3.json"); FIN = 33.50
FONDOS = [("v3_convocatoria", 0.00, 6.46)]
UNO = uno("v1_agenda", 10.15, 12.95)
BL = [(["Si/w un/w tema/y no/w está/w", "en/w la/w convocatoria,/y"], 0), (["la/w Junta/w no/y lo/w debe/w", "votar/y en/w sesión./w"], 1),
      (["El/w reglamento/w de/w la/w Ley/w", "de/w Propiedad/y Horizontal/y"], 0),
      (["dice/w que/w los/w avisos/y", "y/w carteles/y de/w convocatoria/w"], 1),
      (["deben/w indicar/w el/w día,/y", "la/w hora,/y el/w lugar/y"], 0), (["y/w las/w materias/y a/w tratar./y"], 1),
      (["Materias/w a/w tratar/w", "son/w exactamente/w la/w agenda/y"], 0), (["para/w la/w cual/w", "se/w convocó./y"], 1),
      (["En/w muchas/w convocatorias/w", "ponen/w un/w punto/w varios,/y"], 0), (["pero/w ese/w varios/w no/y sirve/w"], 1),
      (["para/w aprobar/w una/w", "cuota/y extraordinaria/y"], 0), (["ni/w para/w elegir/w", "una/w directiva./y"], 1),
      (["Un/w acuerdo/w sobre/w un/w tema/w", "que/w no/y estaba/w en/w la/w agenda/w"], 0),
      (["queda/w expuesto/w", "a/w impugnación/y"], 1), (["y/w a/w la/w observación/w", "ante/w registros/y públicos./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
