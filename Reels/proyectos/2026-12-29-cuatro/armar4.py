"""V4 (si la entrega se atrasa, el seguro igual empieza en la fecha del contrato). Negro desde 47.33 s.
Fondo al inicio: póliza de seguro de un inmueble (imagen del usuario). 1 behind: calendario en "en marzo ... hasta diciembre".
"llévalo a tu casa" → "caso" (su frase de siempre; los modelos dudan entre casa/caso)."""
exec(open(__file__.replace("armar4.py", "cab.py")).read())
V = 4; A = Armador(f"{P}/palabras4.json"); FIN = 47.26
FONDOS = [("v4_seguro", 0.00, 5.64)]
UNO = uno("v1_agenda", 27.60, 30.35)
BL = [(["¿Qué/w pasa/w si/w la/w entrega/y", "de/w tu/w departamento/w"], 0), (["en/w planos/y se/w atrasa?/y"], 1),
      (["Hay/w un/w seguro/y", "que/w igual/w empieza/w"], 0), (["en/w la/w fecha/w del/w contrato./y"], 1),
      (["El/w préstamo/w hipotecario/w", "exige/w un/w seguro/y"], 0), (["contra/w todo/w riesgo/y", "del/w inmueble,/w"], 1),
      (["incendio,/y terremoto,/y", "inundación./y"], 0), (["Si/w compras/w en/w planos,/y"], 1),
      (["el/w contrato/w que/w leí/w", "dice/w desde/w cuándo./y"], 0), (["La/w contratación/w", "de/w ese/w seguro/y"], 1),
      (["se/w efectuará/w a/w partir/w", "de/w la/w fecha/y"], 0), (["de/w la/w entrega/w del/w", "inmueble/w acordada/y"], 1),
      (["en/w el/w contrato/w", "de/w compraventa./y"], 0), (["La/w fecha/w acordada,/y"], 1),
      (["no/w la/w fecha/w en/w la/w que/w", "recibes/w las/w llaves./y"], 0), (["Ahora,/w llévalo/w a/w tu/w casa./y=caso."], 1),
      (["La/w minuta/w que/w firmaste/w", "dice/w que/w te/w entregan/w"], 0), (["el/w departamento/w", "en/w marzo./y"], 1),
      (["La/w inmobiliaria/w se/w atrasa/w", "hasta/w diciembre./y"], 0), (["Desde/w marzo,/y pagas/w", "prima/y de/w un/w seguro/w"], 1),
      (["sobre/w un/w departamento/w", "que/w sigue/w siendo/w una/w obra./y"], 0), (["Y/w el/w beneficiario/w", "exclusivo/y de/w ese/w seguro/w"], 1),
      (["es/w el/w banco,/y"], 0), (["que/w decide/w si/w", "la/w indemnización/y"], 1), (["va/w al/w préstamo/y", "o/w a/w la/w reparación./y"], 0),
      (["Esos/w nueve/y meses/y", "de/w prima/w"], 1), (["los/w pagas/w por/w el/w retraso/y", "de/w la/w inmobiliaria./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
