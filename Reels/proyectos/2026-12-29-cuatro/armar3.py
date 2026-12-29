"""V3 (el departamento no se parece al de la publicidad). Negro desde 60.70 s.
Fondo al inicio: folleto publicitario vs. departamento real (imagen del usuario). 1 behind: acabados en "el cuadro de acabados".
Whisper escribe "lo que requiere. Realmente te vendieron" → se dice "lo que realmente te vendieron" (dos modelos)."""
exec(open(__file__.replace("armar3.py", "cab.py")).read())
V = 3; A = Armador(f"{P}/palabras3.json"); FIN = 60.63
FONDOS = [("v3_folleto", 0.00, 7.50)]
UNO = uno("acabados", 21.30, 24.00)
BL = [(["¿Qué/w pasa/w si/w el/w", "departamento/y que/w te/w entregan/w"], 0), (["no/w se/w parece/y", "al/w de/w la/w publicidad?/y"], 1),
      (["En/w muchos/w contratos,/w"], 0), (["lo/w que/w viste/w en/w el/w video/y", "era/w pura/w decoración./y"], 1),
      (["En/w un/w contrato/w que/w leí,/w"], 0), (["las/w partes/w declaran/w", "estar/w perfectamente/y"], 1), (["informadas/y de/w algo./w"], 0),
      (["Que/w todas/w las/w imágenes,/y", "videos/y y/w proyecciones/y"], 1), (["de/w publicidad/w de/w", "tu/w departamento/w"], 0),
      (["y/w de/w las/w", "áreas/y comunes/y"], 1), (["son/w meramente/w", "referenciales./y"], 0),
      (["Y/w que/w todo/w lo/w que/w", "no/w esté/w en/w el/w cuadro/y"], 1), (["de/w acabados/y del/w anexo/w"], 0),
      (["constituye/w una/w", "propuesta/w decorativa./y"], 1), (["Que/w la/w vendedora/w", "mantiene/w solamente/y"], 0), (["si/w quiere./y"], 1),
      (["Otra/w cláusula/w", "va/w más/w lejos./y"], 0), (["Si/w no/w firmas/w un/w", "acuerdo/w de/w adicionales,/y"], 1),
      (["aceptas/w los/w acabados/y", "del/w anexo./w"], 0), (["En/w oposición/w a/w", "cualquier/w modo/w de/w oferta,/w"], 1),
      (["incluida/w la/w publicidad./y"], 0), (["Ahora/w ponlo/w en/w tu/w caso./y"], 1),
      (["Compraste/w por/w la/w", "piscina/y temperada/y del/w video/w"], 0), (["y/w el/w gimnasio/y equipado/w", "del/w folleto./y"], 1),
      (["Nada/w de/w esto/w", "estaba/w en/w el/w anexo./y"], 0), (["El/w código/w de/w protección/y", "al/w consumidor/y"], 1),
      (["dice/w que/w la/w publicidad/w", "obliga/y al/w proveedor,/w"], 0), (["aunque/w no/w figure/w", "en/w el/w contrato./y"], 1),
      (["Guarda/w los/w folletos,/y", "los/w volantes,/y"], 0), (["los/w correos/y y/w las/w", "capturas/y que/w tienen/w fecha./w"], 1),
      (["Ahí/w está/w lo/w que/w realmente/w", "te/w vendieron./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
