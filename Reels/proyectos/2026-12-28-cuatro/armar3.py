"""V3 (el banco cambia las condiciones del hipotecario: tu silencio es aceptación). Bere amarillo + blanco, sin cortes (sin cola negra, termina en 47.63 s).
Fondo al inicio: aviso del banco de modificación de condiciones (imagen del usuario). 1 behind: laptop con correo en "estado de cuenta o en un correo"."""
exec(open(__file__.replace("armar3.py", "cab.py")).read())
V = 3; A = Armador(f"{P}/palabras3.json"); FIN = 47.58
FONDOS = [("v3_aviso", 0.00, 5.96)]
UNO = uno("v1_carta", 40.80, 43.55)
BL = [(["¿Qué/w pasa/w si/w el/w banco/y", "te/w manda/w un/w aviso/y"], 0), (["cambiando/w las/w condiciones/y", "de/w tu/w hipotecario/w"], 1),
      (["y/w no/y respondes?/y"], 0), (["El/w préstamo/w hipotecario/w", "que/w leí/w"], 1),
      (["permite/w al/w banco/w modificar/y"], 0), (["comisiones,/y gastos/y", "o/w cualquier/w otra/w condición./y"], 1),
      (["Y/w las/w causas/w son/w amplias./y"], 0), (["Una/w crisis,/y un/w cambio/w", "de/w mercado,/y"], 1),
      (["un/w hecho/w ajeno/y", "por/w el/w cual,/w"], 0), (["a/w criterio/y del/w banco,/y"], 1),
      (["se/w deben/w modificar/w", "las/w condiciones./y"], 0), (["Y/w te/w avisan/w con/w 45/y días/y", "de/w anticipación./w"], 1),
      (["Si/w no/y estás/w de/w acuerdo,/w", "terminas/w el/w contrato/y"], 0), (["y/w tienes/w 45/y días/y", "para/w pagar/w"], 1),
      (["la/w totalidad/y del/w préstamo./y"], 0), (["Y/w entre/w mayúsculas,/y", "el/w contrato/w te/w dice,/w"], 1),
      (['"Recuerden/w que/w su/w silencio/y', 'es/w aceptación/y expresa."/y'], 0), (["Ahora,/w llévalo/w a/w tu/w caso./y"], 1),
      (["Te/w queda/w medio/y millón/y", "de/w soles/w de/w deuda./w"], 0), (["Para/w no/w aceptar/w", "una/w comisión/y nueva,/y"], 1),
      (["tienes/w que/w pagar/w", "ese/w medio/y millón/y"], 0), (["en/w mes/y y/w medio./y"], 1),
      (["El/w aviso/w llega/w a/w un/w", "estado/y de/w cuenta/y"], 0), (["o/w en/w un/w correo./y"], 1),
      (["Si/w no/w haces/w nada,/y"], 0), (["la/w comisión/w nueva/w", "ya/w es/w parte/y de/w tu/w contrato./y"], 1)]
exec(open(f"{P}/cuerpo.py").read())
