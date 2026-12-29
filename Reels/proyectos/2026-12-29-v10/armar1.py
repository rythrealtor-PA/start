"""Video 10 (supermercado dentro del condominio: ruido de motores). Solo subtítulos Bere amarillo + blanco, sin imágenes, sin cortes.
Sin cola negra. Correcciones: "un juez o una medida cautelar" → "con una" (dos modelos en el clip);
"medida previsional" → "provisional" (término legal correcto)."""
exec(open(__file__.replace("armar1.py", "cab.py")).read())
V = 1; A = Armador(f"{P}/palabras1.json"); FIN = 85.68
FONDOS = []; UNO = None
BL = [(["Hay/w un/w supermercado/y", "dentro/w de/w tu/w condominio/y"], 0), (["en/w el/w mismo/w terreno/y"], 1),
      (["y/w sus/w motores/y no/w te/w", "dejan/w dormir./y"], 0), (["Muchos/w condominios/w tienen/w", "un/w local/y comercial/y"], 1),
      (["en/w el/w mismo/w terreno/y", "que/w el/w de/w las/w torres./w"], 0), (["Ese/w local/w no/w es/w un/w", "vecino/y externo,/y"], 1),
      (["es/w un/w propietario/y más/y"], 0), (["sometido/w al/w mismo/w", "reglamento/y interno/y que/w tú./w"], 1),
      (["Esto/w es/w lo/w que/w", "tienes/w que/w saber./y"], 0), (["Primero,/y el/w Código/w Civil/w", "prohíbe/w los/w ruidos,/y"], 1),
      (["los/w humos/y y/w las/w", "trepidaciones/y"], 0), (["que/w excedan/w la/w tolerancia/y", "que/w se/w deben/w los/w vecinos./w"], 1),
      (["No/w hace/w falta/w que/w", "sea/w un/w delito/y"], 0), (["para/w que/w se/w pueda/w impedir./y"], 1),
      (["Basta/w con/w que/w", "sea/w intolerable./y"], 0), (["En/w segundo/y lugar,/y", "el/w límite/w técnico./y"], 1),
      (["En/w una/w zona/w residencial/y"], 0), (["y/w también/w en/w una/w", "zona/w mixta/y con/w comercio,/y"], 1),
      (["de/w noche/y no/w se/w pueden/w", "superar/w los/w 50/y decibeles./y"], 0), (["Y/w en/w tercer/y lugar,/y"], 1),
      (["si/w el/w reglamento/w interno/w", "exige/w la/w aprobación/y previa/y"], 0), (["de/w la/w Junta/y General/y"], 1),
      (["para/w cualquier/w obra/y", "que/w afecte/w los/w bienes/w comunes/y"], 0), (["o/w el/w aspecto/w exterior,/y"], 1),
      (["una/w obra/w sin/w ese/w acuerdo/y"], 0), (["no/w tiene/w permiso/y", "de/w la/w Junta./y"], 1),
      (["En/w cuarto/y lugar,/y", "la/w municipalidad./y"], 0), (["Si/w ya/w constató/w el/w ruido/y"], 1),
      (["y/w la/w empresa/w se/w comprometió/w", "a/w corregirlo,/y"], 0), (["ese/w incumplimiento/y", "consta/w en/w un/w acta./y"], 1),
      (["Y/w la/w municipalidad/w tiene/w", "el/w deber/w de/w fiscalizar./y"], 0), (["Y/w puede/w dictar/w una/w", "medida/y previsional/y=provisional"], 1),
      (["para/w paralizar/y la/w obra/y", "mientras/w se/w investiga./w"], 0), (["E/w incluso/w puede/w determinar/w", "la/w clausura/y temporal/y"], 1),
      (["por/w ruidos./y"], 0), (["Y/w la/w paralización/y también/w", "la/w puede/w ordenar/w un/w juez/y"], 1),
      (["o/w=con una/w medida/y cautelar./y"], 0), (["Un/w negocio/w puede/w operar/w", "dentro/w de/w un/w condominio,/w"], 1),
      (["pero/w no/w por/w encima/y", "de/w quienes/w viven/w en/w él./y"], 0), (["La/w licencia/y de/w funcionamiento/y", "le/w permite/w vender,/w"], 1),
      (["no/w le/w permite/w hacer/w", "ruido/y de/w noche,/y"], 0), (["ni/w hacer/w obra/w", "sin/w la/w Junta./y"], 1),
      (["El/w derecho/w de/w los/w propietarios/w", "a/w su/w descanso/y"], 0), (["y/w a/w decidir/w sobre/w", "bienes/w comunes/y"], 1),
      (["no/w se/w negocia/y"], 0), (["por/w la/w venta/w que/w pierde/w", "un/w supermercado./y"], 1)]
exec(open(f"{P}/cuerpo.py").read())
# Toma más cercana que en otros videos: la boca llega a y≈1160, así que el subtítulo baja 50 px (centro 1340, letras ~1242–1441).
d = json.load(open(f"{P}/bere{V}.json"))
for b in d["blocks"]: b["y"], b["safe"] = 1340, [160, 1160, 920, 1470]
json.dump(d, open(f"{P}/bere{V}.json", "w"), indent=1, ensure_ascii=False)
