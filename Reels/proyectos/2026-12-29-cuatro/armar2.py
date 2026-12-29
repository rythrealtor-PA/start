"""V2 (lo que pierde el comprador si incumple vs. lo que paga la inmobiliaria si se atrasa). Negro desde 54.70 s.
Fondo al inicio: balanza desigual (imagen del usuario). La cabeza está alta (~347 px) → durante el fondo, subtítulos de una sola línea.
1 behind: libro de leyes en "El Código Civil dice"."""
exec(open(__file__.replace("armar2.py", "cab.py")).read())
TOP = [160, 240, 920, 337]
V = 2; A = Armador(f"{P}/palabras2.json"); FIN = 54.63
FONDOS = [("v2_balanza", 0.00, 7.58)]
UNO = uno("v1_ley", 39.60, 42.30)
BL = [(["¿Qué/w pasa/w si/w comparas/y"], 0), (["lo/w que/w pierdes/y tú/y"], 1), (["si/w incumples/y"], 0), (["con/w lo/w que/w pierde/w"], 1),
      (["la/w inmobiliaria/y"], 0), (["si/w se/w atrasa?/y"], 1), (["En/w un/w contrato/w que/w leí,/w"], 0), (["no/w hay/w comparación./y"], 1),
      (["La/w compra-venta/w=compraventa es/w de/w", "un/w departamento/w"], 0), (["de/w 640000/y=640,000 soles./y"], 1),
      (["Si/w el/w comprador/w", "incumple,/y"], 0), (["la/w vendedora/w retiene/w", "el/w 20%/y de/w lo/w pagado./w"], 1),
      (["Si/w pagó/w la/w mitad,/w", "son/w 64000/y=64,000 soles./y"], 0), (["Y/w además,/w se/w reserva/w", "la/w indemnización/y"], 1),
      (["por/w cualquier/w", "tipo/w de/w daño./y"], 0), (["Si/w la/w vendedora/w", "se/w atrasa/y en/w la/w entrega,/w"], 1),
      (["paga/w 2100/y=2,100 soles/y", "por/w cada/w uno./w"], 0), (["Ahora,/w imagínate/w que/w", "esto/w te/w pase/w a/w ti./y"], 1),
      (["Para/w pagar/w lo/w mismo/w", "que/w retiene/y a/w ese/w comprador,/w"], 0), (["la/w inmobiliaria/w tendría/w", "que/w atrasarse/y"], 1),
      (["dos/y años/y y/w medio/y"], 0), (["y/w la/w penalidad/y", "de/w la/w vendedora/w"], 1), (["excluye/y el/w caso/w fortuito,/y"], 0),
      (["la/w fuerza/y mayor/y", "y/w los/w hechos/w de/w terceros./y"], 1), (["El/w Código/y Civil/y dice/w"], 0),
      (["que/w la/w penalidad/w", "limita/y la/w indemnización/w"], 1), (["a/w ese/w monto/y"], 0),
      (["a/w menos/w que/w se/w haya/w", "pactado/w el/w daño/y ulterior./y"], 1), (["La/w retención/w", "del/w comprador/y"], 0),
      (["trae/w daño/w ulterior/y", "pactado./y"], 1), (["La/w penalidad/w", "de/w la/w vendedora/y"], 0), (["en/w ese/w contrato/w", "no/y lo/w trae./y"], 1)]
exec(open(f"{P}/cuerpo.py").read())
