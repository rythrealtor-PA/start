# Aprendizajes

> Claude agrega aquí, con fecha, cada corrección tuya que aplique a todos los videos.
> Lo lee antes de cada edición para no repetir errores.

<!-- Ejemplo:
- 2026-11-10: Zooms más lentos (curva suave, 0.6 s mínimo).
- 2026-11-10: Nunca subtítulos en rojo.
-->
- 2026-11-09: No poner música. El usuario la agrega después en la app (Instagram/TikTok). Efectos de sonido sí se pueden usar, pocos.
- 2026-11-09: La marca se escribe "Ashwood Real Estate" (el transcriptor la oye como "ash with").
- 2026-11-09: El usuario definió 5 estilos de edición propios (texto/imágenes DETRÁS de la persona). Están en `marca/estilos-edicion.md`. Léelo siempre y úsalos por número o nombre. En el primer reel usó el 2 (texto grande con dos fuentes) y el 4 (hook text).
- 2026-11-09: Sobre una pared clara, el texto va en tonos oscuros (#161616) + dorado oscuro (#B8862E) con sombra suave. El blanco no se lee.
- 2026-11-09: En el reel de "3 mistakes" el usuario pidió quitar TODOS los subtítulos y dejar solo los títulos detrás de la cabeza. En los próximos videos, por defecto: solo títulos detrás de la cabeza, sin subtítulos (pregunta si los quiere).
- 2026-11-11: Fondo claro con planta (verde): la frase serif va en BLANCO con sombra fuerte (shadow 0.85) y la palabra gruesa en #161616. El dorado no se leía. Las frases largas (≥10 letras) llevan overlap 10 para que la cabeza no tape el centro.
- 2026-11-11: Video "Airbnb / rental license": el usuario pidió NO cortar el video y NO poner subtítulos; solo hook text (títulos detrás de la cabeza) + 1 behind con la foto que manda.
- 2026-11-11: Video "brokerage de 10 días" (Ashwood, Heather y Emily): hook text SOLO en los primeros 8 s, sin títulos después, sin subtítulos y sin cortes. 3 behind cuando habla de los Poconos; 1 behind (foto de casa) cuando habla de la experiencia de Emily.
- 2026-11-11: 3 behind: las tarjetas van bajas (overlap ~260) y la del medio va centrada sobre la cabeza, que no siempre está al centro del cuadro, para que de verdad queden detrás. Si el video original ya trae gráficos (como la foto de las agentes), no los tapes.
- 2026-11-21: Videos de la carpeta "Google Earth" ya traen subtítulos quemados del usuario: NO tocarlos (él los revisa). Se les aplica corrección de color suave (eq brightness 0.04, contrast 1.06, saturation 1.08 + colorbalance cálido) porque salen oscuros.
- 2026-11-21: Video 3 (preguntas de Google): títulos en todo el video (el usuario aprobó el plan completo), fondo de drone en el hook y barras de búsqueda en cada pregunta.
- 2026-11-22: Animaciones explicativas (herramientas/animaciones.py): panel oscuro semitransparente con dibujos en colores claros, ENCIMA del video (no detrás), debajo de la cara (y≈1045–1375) y arriba de la zona de subtítulos. Pensadas para que un niño de 12 años entienda. Escenas: "roof" (gotera → el vendedor debe decirlo) y "disagree" (buyer y seller discuten, se dan la espalda, earnest money vuelve).
- 2026-11-22: Cuando el usuario quiere que se vean las fotos, no importa que tapen su cara.
- 2026-11-22: Animaciones: NO desvanecer al final si el usuario pide que dure hasta una frase; terminarla 0.001 s antes del corte (jump cut) del clip. En la animación de discusión, NADA de palabras (ni etiquetas BUYER/SELLER): solo símbolos (!?, #@%!, ✕). Solo se permitió el texto "Earnest money back".
- 2026-11-22: Video Tobyhanna vs Pocono Pines: el usuario manda las fotos en varios mensajes; NO empezar hasta que diga. Tobyhanna/Pocono Pines con solo texto "TOBYHANNA $300K" / "POCONO PINES $500K" (suave y cool, sin imágenes); Lake Naomi con 3 behind (piscina con tobogán, piscina techada, golf).
- 2026-11-22: Si el bloque de título es muy alto, la herramienta lo empuja hacia abajo (min_top) y la cabeza lo tapa. Con la cabeza alta (y≈480), usa serif ~125 y número ~260 con "min_top": 140. Texto al frente sobre pelo oscuro: en BLANCO con sombra, no negro.
- 2026-11-22: Exportar SIEMPRE el final "para celular": H.264 High, `-crf 20 -maxrate 8M -bufsize 16M -movflags +faststart` (≈8 Mbps). Un video de 52 s a 17 Mbps pesó 106 MB y el usuario no lo pudo descargar en el teléfono; con 8 Mbps pesa ~52 MB y se ve igual.
- 2026-11-26: Para videos largos (>60 s), exportar la versión de celular en ~3 Mbps (`-b:v 2800k -maxrate 3500k`) para quedar <50 MB. A 8 Mbps un video de 2:14 pesó 86 MB.
- 2026-11-26: Cuando el usuario manda un personaje o imagen, USAR ESA MISMA IMAGEN (recortada y animada), nunca redibujarlo. Un turkey dibujado por Claude le pareció "malísimo y súper feo". `herramientas/turkey.py` ahora recorta `referencias/turkey-referencia.jpg`, mueve el ala recortada y dibuja el parpadeo encima.
- 2026-11-28: El usuario agregó los estilos 6 ("hook con palabra del medio": degradado vino→naranja que se mezcla con el fondo) y 7 ("atrás y adelante": idea principal detrás de la cabeza, lo secundario delante como subtítulo). Ver `marca/estilos-edicion.md`.
- 2026-11-29: Textos y títulos MÁS PEQUEÑOS para que se vean bien en Instagram y TikTok (ver "Tamaños para Reels / TikTok" en estilos-edicion.md): ancho máximo 760 px, serif ~78, palabra grande ~165, nada arriba de y=240 ni en la columna de botones de la derecha.
- 2026-11-29: Fondo de video detrás de la persona: el usuario puede mandar su propio clip (NYC) y foto (Jim Thorpe); la foto se convierte en clip con zoom lento (Ken Burns). Wikimedia bloquea descargas desde esta sesión (429): pedir las fotos al usuario.
- 2026-12-01: Estilo 8 (lentes): si el marco es grueso y del mismo tono que la luna (Wayfarer), la detección automática falla; marcar las lunas a mano con `poly_mask`. Acercar la cámara a los lentes (~1.9x) para que las letras se lean en el celular. Ejemplo completo: `proyectos/2026-12-01-lentes/armar.py` (Kling B/N + lentes + desenfoque + B/N→color por partes + transiciones zoom-blur en cortes).
- 2026-12-01: En el reel JUST SOLD el usuario prefirió letras BLANCAS en los lentes (no arcoíris), el video horizontal de la casa completo con fondo desenfocado (no recortado a vertical), el paso B/N→color rápido (~1 s) y la primera toma de la casa más larga (cámara lenta x0.65).
- 2026-12-01: Transición preferida de foto/persona → video de la casa: SIN desenfoque. La cámara sube suave por encima de la cabeza hacia la casa de fondo y la casa del video aparece por disolvencia exactamente en el mismo lugar y tamaño (match), luego la cámara se aleja hasta el video completo. Ver `proyectos/2026-12-01-lentes/armar.py` (foto_cam, K0, HOUSE_FOTO/HOUSE_LAYOUT).
- 2026-12-01: Piercings de la agente: aros DELGADOS y OSCUROS, uno en la fosa nasal (a la derecha de la pantalla) y otro en el labio inferior un poco a la derecha del centro. `herramientas/piercings.py` los dibuja; en video se siguen con flujo óptico (OpenCV). Las fotos de caras reales NO se suben al repositorio (quedan solo en la carpeta local).
- 2026-12-02: Primer video con "Bere edit" (seminario de administración de edificios): 3 clips unidos en el orden que pidió el usuario, pausas >0.35 s quitadas, toma repetida eliminada ("donde aprenderás cómo" x2). Bloques Bere al pecho (y≈1320, size 135) y título fijo arriba. Spec en `proyectos/2026-12-02-seminario/bere.json`.
- 2026-12-02: Al quitar tomas repetidas, NO cortar el final de la palabra anterior ("interesante" quedó cortada): usar el mapa de energía del audio para ubicar el fin real y dejar ~0.2 s antes del siguiente clip. Transcribir cada fragmento por separado para saber qué palabra es cada uno.
- 2026-12-02: Extras de celebración: confeti 0–2 s con sonido MUY bajo (≈ -24 dBFS), banner Bere arriba ("¡ENTRADAS AGOTADAS!!!") y tarjeta de horarios con la hora que se ilumina cuando la menciona (`proyectos/2026-12-02-seminario/extras.py`).
- 2026-12-02: Cierre chistoso (blooper): 0.7 s de "TV malograda" (estática + bandas + pitido 1 kHz) y luego el clip en blanco y negro con su voz. Los bloopers suelen venir con audio mucho más bajo: normalizar ese clip por separado antes de unirlo.

- 2026-12-10 · Nuevo "title degradado" en Bere edit (9b): título grande con degradado amarillo→blanco, rebote al entrar, y sus palabras se quitan de los subtítulos. Clash Display no se puede bajar en la nube (Fontshare bloqueado): usar Inter Display ExtraBold hasta que manden el .otf.
- 2026-12-10 · La usuaria pidió que los subtítulos queden SIEMPRE dentro de la zona segura de Reels/TikTok (botones no deben tapar texto) y "no cometer errores": usar `"safe"` en bere.py y correr verificar.py (0 cuadros fuera) antes de entregar.
- 2026-12-11 · Wikimedia volvió a dar 429 (y thumb.wikimedia.org está bloqueado). Las imágenes de fondo se generaron con Gemini por Composio (~$0.06 c/u, 2K, sin texto ni caras). Oscurecer la parte de arriba de la imagen para que el texto blanco/amarillo se lea. Entrada izquierda→derecha: deslizar solo 10 px (con 45 px pisaba la palabra anterior).

## 2026-12-14 · 4 videos Ashwood (USDA, wire fraud, papeles de impuestos, first-time homebuyer)
- Variar el hook entre videos del mismo lote: title degradado (verde agua en el Bere, dorado en el normal), texto detrás de la cabeza + tarjeta "1 behind", estilo 7 atrás + estilo 6 adelante, 3 behind.
- Tarjeta de email falsa (genérica, sin marcas) dibujada con PIL en vez de imagen con IA: el texto sale legible y no cuesta nada (`tarjeta_email.py`).
- Degradado vino→naranja no se lee sobre el polo azul marino: adelante del pecho usar dorado→naranja.
- Título detrás de la cabeza: `overlap` ~40 con palabras grandes; con 105 la cabeza tapaba la mitad de "HOLIDAYS?".
- `words_without_titles` quita palabras repetidas ("they", "a") fuera de la frase del título: mejor quitar por rango de tiempo en el armar*.py.
