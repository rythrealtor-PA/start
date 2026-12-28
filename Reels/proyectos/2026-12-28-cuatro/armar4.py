"""V4 (firmas que aceptas un reglamento interno que nadie te muestra). Bere amarillo + blanco, sin cortes (negro desde 52.30 s).
Fondo al inicio: firma de compraventa y reglamento interno (imagen del usuario). 1 behind: sala de junta en "juntar a los propietarios"."""
exec(open(__file__.replace("armar4.py", "cab.py")).read())
V = 4; A = Armador(f"{P}/palabras4.json"); FIN = 52.23
FONDOS = [("v4_reglamento", 0.00, 7.48)]
UNO = uno("v1_sala", 37.30, 39.95)
BL = [(["¿Qué/w pasa/w si/w firmas/w", "que/w aceptas/w"], 0), (["el/w reglamento/y interno/y", "de/w tu/w edificio/w"], 1),
      (["y/w nadie/y te/w lo/w muestra?/y"], 0), (["En/w muchos/w contratos/w", "lo/w aceptas/w"], 1), (["antes/y de/w que/w exista./y"], 0),
      (["En/w una/w compra-venta/w=compraventa", "que/w leí,/w"], 1), (["el/w comprador/w declara/w", "que/w aceptará/y"], 0),
      (["el/w reglamento/w interno/w", "del/w edificio/w"], 1), (["que/w oportunamente/y", "se/w otorgará./y"], 0),
      (["Ahora,/w llévalo/w a/w tu/w caso./y"], 1), (["Este/w reglamento/w decide/w", "cuánto/w pagas/w de/w mantenimiento,/y"], 0),
      (["qué/w son/w áreas/y comunes/y"], 1), (["y/w cuáles/w se/w quedan/w", "con/w inmobiliaria./y"], 0),
      (["Decide/w si/w la/w azotea,/y", "los/w aires/y"], 1), (["o/w los/w depósitos/y sobrantes/w"], 0),
      (["siguen/w siendo/w de/w la/w empresa/y", "para/w vender/w después./w"], 1), (["Después,/w decide/w si/w", "las/w mascotas/y"], 0),
      (["o/w el/w alquiler/y por/w días/y", "estarán/w permitidos/w"], 1), (["y/w lo/w redacta/w", "la/w inmobiliaria,/y"], 0),
      (["cuando/w todavía/w es/w", "dueña/y de/w todo./y"], 1), (["Cambiarlo/w después/w exige/w"], 0),
      (["juntar/w a/w los/w propietarios/y"], 1), (["y/w alcanzar/w la/w mayoría/y"], 0),
      (["que/w fija/w la/w ley/w", "o/w el/w propio/w reglamento./w"], 1), (["La/w firma/y de/w la/w compra-venta/w=compraventa"], 0),
      (["ya/w es/w tu/w aceptación./y"], 1), (["Ese/w reglamento/w", "entra/w inscrito/y"], 0), (["con/w el/w edificio/w"], 1),
      (["y/w desde/w el/w primer/y día/y"], 0), (["manda/y sobre/w tu/w departamento./y"], 1)]
exec(open(f"{P}/cuerpo.py").read())
