"""V1 (appraisal came in low). Título gancho "your APPRAISAL came in low" (esas palabras no van en subtítulos).
Pizarra 3.40–12.05 s (pizarra.py): oferta $300,000 vs tasación $290,000 → diferencia $10,000; esos segundos los subtítulos van arriba.
Whisper oye "$200,000"; el ejemplo solo cuadra con $300,000 (diferencia de $10,000) → se muestra $300,000 (aprobado por el usuario).
1 behind: efectivo en "you pay the difference in cash". "met in the middle" → "meet"."""
exec(open(__file__.replace("armar1.py", "cab.py")).read())
V = 1; A = Armador(f"{P}/palabras1.json"); FIN = 37.45; PIZ = (3.40, 12.05)
TIT = titulo("your appraisal came in low", "appraisal", 3.30, 1.04)
UNO = uno("v1_efectivo", 18.45, 21.20)
BL = [(["don't/w panic,/y", "you/w have/w options./y"], 0),
      (["So/w let's/w say/w you/w", "offer/w $200000/y=$300,000"], 1), (["and/w the/w appraisal/y says/w"], 0),
      (["that/w the/w house/w is/w", "worth/w $290000/y=$290,000"], 1), (["The/w bank/y will/w", "only/w lend/w"], 0),
      (["based/w on/w the/w", "lower/y number./y"], 1),
      (["So/w now/w what?/y"], 0), (["Option/w one,/y the/w seller/w", "lowers/w the/w price/y"], 1),
      (["for/w the/w appraisal/y value,/y"], 0), (["which/w is/w very/w common./y"], 1),
      (["Option/w two,/y you/w pay/w", "the/w difference/y"], 0), (["in/w cash./y"], 1),
      (["In/w this/w case,/w it's/w", "$10000/y=$10,000 in/w cash,/y"], 0), (["apart/w from/w the/w", "closing/y cost/y"], 1),
      (["and/w the/w down/y payment/y", "of/w the/w mortgage./w"], 0), (["Option/w three,/y you/w", "met/w=meet in/w the/w middle./y"], 1),
      (["And/w if/w your/w contract/w has/w", "an/w appraisal/y contingency,/y"], 0), (["you/w can/w walk/y away/y"], 1),
      (["and/w keep/w your/w", "earnest/y money./y"], 0), (["And/w that's/w exactly/y why/w"], 1),
      (["I/w always/w look/w at/w that/w", "before/w you/w sign./y"], 0)]
exec(open(f"{P}/cuerpo.py").read())
