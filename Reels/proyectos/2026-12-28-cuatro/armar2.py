"""V2 (servidumbre eléctrica "levantada" con una copia sin firmas). Bere amarillo + blanco, sin cortes (sin cola negra, termina en 47.80 s).
Fondo al inicio: lote con torres de alta tensión (imagen del usuario). 1 behind: escritura en "estaba en una escritura del 2024 que no se entregó"."""
exec(open(__file__.replace("armar2.py", "cab.py")).read())
V = 2; A = Armador(f"{P}/palabras2.json"); FIN = 47.75
FONDOS = [("v2_servidumbre", 0.00, 7.70)]
UNO = uno("papeles", 24.55, 27.30)
BL = [(["¿Qué/w pasa/w si/w", "compras/w un/w lote/y"], 0), (["y/w la/w vendedora/w", "te/w dice/w que/w"], 1),
      (["la/w servidumbre/y eléctrica/y", "ya/w se/w levantó?/y"], 0), (["En/w un/w caso,/w", "la/w prueba/y era/w"], 1),
      (["una/w copia/w sin/y firmas./y"], 0),
      (["Revisé/w la/w compra/w", "de/w un/w lote,/y"], 1), (["una/w habilitación/y urbana/y", "fuera/w de/w Lima./w"], 0),
      (["Sobre/w el/w terreno/w", "había/w una/w servidumbre/y"], 1), (["a/w favor/w de/w la/w", "empresa/w eléctrica./y"], 0),
      (["La/w vendedora/w presentó/w", "una/w aclaratoria/y"], 1), (["de/w esa/w empresa/w que/w", "levantaba/w la/w servidumbre/w"], 0),
      (["sobre/w 63/y partidas./y"], 1), (["Era/w una/w copia/w sin/y firmas./y"], 0),
      (["Y/w la/w lista/w de/w", "las/w 63/w partidas/w"], 1), (["estaba/w en/w una/w escritura/y", "del/w 2024/y"], 0),
      (["que/w no/y se/w entregó./y"], 1), (["Ahora,/w llévalo/w a/w tu/w caso./y"], 0),
      (["No/w sabes/w si/w tu/w lote/y", "está/w en/w esa/w lista./w"], 1),
      (["Una/w servidumbre/w es/w", "un/w gravamen/y sobre/w tu/w terreno./w"], 0),
      (["El/w préstamo/w hipotecario/w que/w leí/w"], 1), (["la/w pone/w en/w la/w misma/w lista/y"], 0),
      (["que/w las/w hipotecas/y", "y/w los/w usufructos./y"], 1), (["Se/w pidió/w que/w la/w", "escritura/w aclaratoria/y"], 0),
      (["se/w otorgara/w antes/y", "de/w la/w compra-venta/w=compraventa"], 1), (["y/w que/w la/w vendedora/w", "declarara/y"], 0),
      (["que/w por/w el/w lote/w", "no/y pasan/w redes/y"], 1), (["de/w media/y ni/w de/w", "alta/y tensión./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
