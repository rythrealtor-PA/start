"""V2 (Tribunal Constitucional: duplicado de la llave de la azotea). Bere amarillo + blanco, sin cortes (negro desde 35.37 s).
Fondo al inicio: llave con etiqueta "DUPLICADO AZOTEA" (imagen del usuario). 1 behind: Tribunal en "El Tribunal dijo que la libertad de tránsito".
Corrección: "Un ajuste de propietarios" -> "Una JUNTA de propietarios" (así lo dice; el resto del video habla de la Junta)."""
exec(open(__file__.replace("armar2.py", "cab.py")).read())
TOP = [160, 240, 920, 398]  # la cabeza llega a y≈409
V = 2; A = Armador(f"{P}/palabras2.json"); FIN = 35.30
FONDOS = [("v2_azotea", 0.00, 6.96)]
UNO = uno("v3_tribunal", 10.15, 12.80)
BL = [(["Un/w=Una ajuste/y=Junta", "de/w propietarios/w"], 0), (["le/w impidió/y", "a/w un/w propietario/w"], 1),
      (["subir/w a/w una/w azotea./y"], 0), (["El/w Tribunal/y Constitucional/y"], 1),
      (["le/w ordenó/w entregarle/w", "un/w duplicado/y de/w la/w llave./y"], 0),
      (["Esto/w es/w real/y", "y/w pasó/w en/w un/w edificio/w"], 1), (["en/w San/y Miguel./y"], 0),
      (["El/w Tribunal/y dijo/w que/w", "la/w libertad/y de/w tránsito/y"], 1),
      (["también/w se/w ejerce/w", "en/w las/w áreas/w comunes/y"], 0), (["de/w uso/w común/w", "que/w están/w dentro/w"], 1),
      (["de/w una/w propiedad/w privada./y"], 0),
      (["Y/w encontró/w que/w la/w Junta/y", "había/w impedido/w el/w acceso/y"], 1),
      (["conociendo/w el/w reglamento/y", "de/w propiedad/w horizontal/w"], 0),
      (["y/w una/w independización/y", "inscrita./y"], 1),
      (["Ordenó/w a/w la/w Junta/w", "dejar/w de/w impedirle/w el/w paso/y"], 0), (["a/w la/w azotea/y"], 1),
      (["y/w entregarle/w el/w duplicado/y", "de/w la/w llave./y"], 0), (["La/w Junta/w perdió/y"], 1),
      (["porque/w el/w reglamento/w inscrito/y", "respaldaba/w al/w propietario./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
