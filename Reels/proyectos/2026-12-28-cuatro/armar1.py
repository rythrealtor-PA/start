"""V1 (pagar dos cuotas juntas del hipotecario no ahorra intereses). Bere amarillo + blanco, sin cortes (negro desde 46.97 s).
Fondo al inicio: cuota hipotecaria (imagen del usuario). 1 behind: calendario en "solo adelantaste el calendario".
"si es prepago" se muestra "sí es PREPAGO" (pagas más de dos meses: sí es prepago)."""
exec(open(__file__.replace("armar1.py", "cab.py")).read())
V = 1; A = Armador(f"{P}/palabras1.json"); FIN = 46.90
FONDOS = [("v1_hipoteca", 0.00, 6.38)]
UNO = uno("v1_agenda", 30.15, 32.75)
BL = [(["¿Qué/w pasa/w si/w pagas/w", "dos/y cuotas/y juntas/y"], 0), (["de/w tu/w hipotecario/y"], 1),
      (["pensando/w que/w", "ahorras/w interés?/y"], 0), (["En/w el/w contrato/w que/w leí,/w"], 1), (["no/y ahorras/w nada./y"], 0),
      (["El/w préstamo/w hipotecario/y"], 1), (["reconoce/w tu/w derecho/y", "a/w pagar/w por/w adelantado,/y"], 0),
      (["total/w o/w parcialmente,/y"], 1), (["pero/w define/w qué/w es/w", "un/w pago/y anticipado,/y"], 0),
      (["aquel/w pago/w mayor/y", "a/w dos/y cuotas./y"], 1), (["Si/w pagas/w eso/w o/w menos,/y"], 0),
      (["es/w un/w adelanto/y de/w cuota./y"], 1), (["Y/w se/w aplica/w a/w la/w siguiente/y"], 0),
      (["sin/w que/w se/w deduzcan/w", "los/w intereses,/y"], 1), (["comisiones/y ni/w gastos./y"], 0),
      (["Ahora/w llévalo/w a/w tu/w caso./y"], 1), (["Recibes/w una/w gratificación/y", "y/w pagas/w dos/w cuotas./w"], 0),
      (["Crees/w que/w bajaste/w tu/w deuda/y", "y/w tus/w intereses,/y"], 1), (["pero/w solo/y adelantaste/w", "el/w calendario./y"], 0),
      (["Pagas/w más/w de/w dos/w meses,/y"], 1), (["si/w=sí es/w prepago/y", "y/w baja/w el/w capital./y"], 0),
      (["Y/w ahí/w hay/w otra/w trama./y"], 1), (["Si/w no/w eliges/w entre/w", "reducir/w la/w cuota/y o/w el/w plazo/y"], 0),
      (["dentro/w de/w 15/y días,/y"], 1), (["el/w banco/w reduce/w", "el/w número/y de/w cuotas./y"], 0),
      (["La/w elección/w se/w hace/w", "por/w escrito/y"], 1), (["y/w se/w tramita/w en/w el/w", "momento/w del/w pago./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
