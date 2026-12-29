"""V1 (compraste en planos con crédito y la inmobiliaria no entrega: sigues pagando al banco). Bere amarillo + blanco, sin cortes (sin cola negra).
Fondo al inicio: obra paralizada (imagen del usuario). 1 behind: cuota hipotecaria en "pagas dos años de cuotas".
"y/o vendedora" se muestra "o vendedora" (el formato de tokens no admite "/")."""
exec(open(__file__.replace("armar1.py", "cab.py")).read())
V = 1; A = Armador(f"{P}/palabras1.json"); FIN = 59.88
FONDOS = [("v1_obra", 0.00, 8.32)]
UNO = uno("v1_hipoteca", 27.45, 30.15)
BL = [(["¿Qué/w pasa/w si/w compraste/w", "en/w planos/y con/w crédito/y"], 0), (["y/w la/w inmobiliaria/y", "no/w te/w entrega/w"], 1),
      (["el/w departamento?/y"], 0), (["Sigues/w pagando/w", "al/w banco/y"], 1), (["y/w eso/w lo/w firmaste/w tú./y"], 0),
      (["Lo/w he/w leído/w en/w", "diferentes/w contratos/y"], 1), (["con/w todos/w los/w bancos./y"], 0),
      (["Y/w dice,/w la/w empresa/w", "constructora/y"], 1), (["o/w vendedora/y", "del/w inmueble/w"], 0),
      (["será/w la/w única/y", "responsable/y de/w su/w entrega./w"], 1), (["Y/w en/w la/w", "línea/w siguiente,/y"], 0),
      (["los/w reclamos/y que/w tengas/w", "contra/w la/w constructora/w"], 1), (["no/y afectarán/y", "de/w modo/w alguno/w"], 0),
      (["tus/w obligaciones/y", "con/w el/w banco./y"], 1), (["Ahora,/w llévalo/w a/w tu/w caso./y"], 0),
      (["La/w obra/w se/w atrasa/y", "dos/y años,/y"], 1), (["pagas/w dos/y años/y de/w cuotas/w"], 0),
      (["por/w un/w departamento/w", "que/w no/y tienes/y"], 1), (["y/w además/w el/w alquiler/y", "donde/w vives./w"], 0),
      (["El/w departamento/w luego/w", "llega/w con/w fallas,/y"], 1), (["la/w cuota/w no/w baja/y", "un/w sol,/y"], 0),
      (["la/w inmobiliaria/w", "desaparece,/y"], 1), (["la/w deuda/y con/w el/w banco/w", "sigue/w entera/y"], 0),
      (["y/w a/w tu/w nombre./y"], 1), (["En/w ese/w proyecto,/w", "el/w mismo/y banco/y"], 0),
      (["le/w prestó/w a/w la/w", "inmobiliaria/w para/w construir/y"], 1), (["y/w la/w plata/y de/w", "los/w compradores/w"], 0),
      (["tenía/w que/w entrar/w a/w", "una/w cuenta/y"], 1), (["de/w ese/w banco./y"], 0),
      (["Y/w en/w tu/w contrato,/w", "el/w riesgo/y de/w la/w entrega/w"], 1), (["quedó/w entre/w tú/y", "y/w la/w constructora./y"], 0),
      (["El/w mensaje/w es/w", "muy/w claro./y"], 1), (["El/w banco/w no/y te/w va/w", "a/w proteger/y"], 0),
      (["si/w la/w constructora/w", "no/w te/w entrega/y"], 1), (["el/w departamento./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
