# Estilos de edición de la marca (definidos por el usuario el 2026-11-09)

> Claude: lee este archivo en cada video, junto con `estilo.md` y `aprendizajes.md`.
> El usuario pide los estilos por número o por nombre ("usa la 2 y el hook text").
> Si no dice cuáles, propón en el plan cuáles usar y en qué momento.
> Las imágenes de referencia están en `referencias/estilos/`.

La clave de todos: **el texto o la imagen va DETRÁS de la persona**. Es lo más importante.
Se logra recortando a la persona en cada cuadro (MODNet, `herramientas/matte.py`) y poniéndola encima.

---

## 1 · "3 behind" (tres imágenes detrás)
- **Ref:** `referencias/estilos/1-three-behind.png`
- El usuario manda **3 imágenes** (por ejemplo, fotos de casas).
- Aparecen con una animación **smooth** (fade + escala o deslizamiento suave, una tras otra) **detrás de la persona**, en la parte de arriba: arriba a la izquierda, centro y derecha, como tarjetas con sombra, ligeramente inclinadas y superpuestas.
- Salen igual de suave.

## 2 · Texto grande con dos fuentes (detrás de la persona)
- **Ref:** `referencias/estilos/2-texto-grande-detras-a.png` ("AGENT mastermind") y `2-texto-grande-detras-b.png` ("The first showing of your house happens online").
- Texto **grande** que mezcla **dos tipos de fuente** y **dos colores** (una palabra en sans muy gruesa y otra en serif itálica).
- Va **detrás de la persona** todo el tiempo que está en pantalla. La cabeza tapa solo una parte para que se lea.
- **Aparece y desaparece de forma smooth y rápida** (unos 0.3 s de entrada y 0.2 s de salida).
- Mientras está, se **ocultan los subtítulos** normales, porque el texto grande ya es lo que dice.
- Receta Ashwood: línea serif itálica (Playfair Display ExtraBold Italic, dorado oscuro `#B8862E`) + línea sans gruesa (Inter Black, `#161616`) que ocupa todo el ancho.

## 3 · "1 behind" (una foto detrás de la cabeza)
- **Ref:** `referencias/estilos/3-one-behind.png`
- El usuario manda **una foto** (por ejemplo, una captura o la foto de una casa).
- Se pone **detrás de la cabeza** del que habla, entra smooth y sale igual.
- Dura **solo 2 segundos**.

## 4 · "Hook text" (título detrás + subtítulos encima)
- **Ref:** el hook de los primeros segundos.
- Un **título detrás de la cabeza** y, al mismo tiempo, los **subtítulos por encima de la persona**, cambiando mientras habla.
- El título dura **3 segundos**. Se usa en el hook (0–3 s).

## 5 · Título detrás de la cabeza (solo título)
- **Ref:** `referencias/estilos/5-titulo-detras.png` ("Right person")
- Igual que el 4, pero **solo el título** detrás de la cabeza, sin subtítulos encima.

---

## Cómo se construyen (herramienta)
Estilos 2, 4 y 5 (texto): `herramientas/text_behind.py` con un `capas.json` (ejemplo completo en `proyectos/2026-11-09-drive-reel/capas.json`).
```bash
python3 herramientas/text_behind.py --input proyectos/X/v1_corte.mp4 --spec proyectos/X/capas.json \
  --output proyectos/X/v3_texto.mp4 --ass-in proyectos/X/subs.ass --ass-out proyectos/X/subs_final.ass
ffmpeg -i proyectos/X/v3_texto.mp4 -vf "ass=proyectos/X/subs_final.ass:fontsdir=marca/fuentes" -c:a copy proyectos/X/v4.mp4
```
- `"y": "auto"` (valor por defecto) mide dónde está la cabeza y coloca el texto para que la tape solo un poco (`"overlap"`, 60 px; baja el número si la cabeza tapa demasiado, como cuando la persona se inclina hacia la cámara).
- `"hide_captions": true` en las capas del estilo 2; `false` en el hook (estilo 4).
- Estilos 1 y 3 (imágenes): en "lines" usa `{"image": "ruta.jpg", "width": 860, "border": 10, "radius": 28, "rotate": 0}` (ruta relativa a capas.json). Para el 3 ("1 behind") la capa dura 2 s y `"overlap"` ~200 para que la cabeza tape la parte de abajo de la foto.
- Estilo 1 ("3 behind"): capa con `"layout": "row"` y 3 imágenes; cada una con `"x"`, `"dy"`, `"rotate"`, `"width"`/`"height"` (recorte). Ejemplo en `proyectos/2026-11-11-poconos-emily/capas.json`. Opciones de capa: `"stagger"`, `"in"`, `"out"` (segundos).

## Extras (agregados el 2026-11-21, video "Google questions")
- **Fondo de video detrás de la persona:** en capas.json, `"backgrounds": [{"video": "../../broll/clip.mp4", "start": 0, "end": 2.85, "fade_in": 0, "fade_out": 0.3}]`. El clip reemplaza la pared y la persona queda al frente; los títulos van entre el fondo y la persona. Úsalo en el hook en vez de una toma de Google Earth.
- **Barra de búsqueda que se escribe sola:** en "lines", `{"search": "is it expensive to live in the Poconos?", "width": 1000, "height": 150, "size": 50, "type_time": 1.3}`. Es genérica, sin logo de Google. Usa `overlap` ~40 para que la cabeza toque solo el borde de abajo y la pregunta se lea.
- **Clips de stock con cortes bruscos:** usa una sola toma en cámara lenta suavizada (`setpts=2*PTS,minterpolate=fps=30:mi_mode=mci`), sin cortes dentro del hook.
- **Número que cuenta hacia arriba** (precios, acres): en "lines", `{"count": 300, "fmt": "${}K", "font": "heavy", "max_size": 330, "count_time": 1.0}`. Va de 0 al número con suavidad; se ve "smooth y cool" para precios.
- **Capa al frente** (`"front": true` + `"y"` fijo): cuando el video original ya trae un zoom a la cara y la cabeza taparía todo el título, ese título va encima de la persona.

## Personaje animado que se asoma (2026-11-26, Thanksgiving)
- `herramientas/turkey.py`: un turkey dibujado (original, estilo cartoon) se asoma por un costado con medio cuerpo, saluda con el ala y parpadea. Ciclo: 6 s sin turkey, 8 s saludando, se va, y vuelve por el lado contrario. Sin sonido.
- Opciones: `--first 6 --gap 6 --show 8 --size 640 --y 900 --peek 0.67`. `--y 900` lo deja entre el título de arriba y los subtítulos, y del lado derecho no queda debajo de los botones de Instagram.

---

## 6 · Hook title con "palabra del medio" (guardado el 2026-11-28)
- **Ref:** `referencias/estilos/6-hook-palabra-del-medio.jpg` ("Don't / listen / to them.")
- 2 o 3 palabras en líneas **escalonadas** (la primera más a la izquierda, la última más a la derecha), en serif elegante y delgada (Playfair Display Regular).
- La **palabra del medio** es la protagonista: más grande, con **degradado vino → naranja oscuro** (`#6E1E3A → #E36A3F`) y un poco transparente, para que el color **se adapte al fondo** (sobre el pelo o la ropa cambia de tono). Las otras palabras van en blanco.
- Va **delante** de la persona (capa `front`), a la altura del pecho, sin tapar la cara.
- Receta (capas.json):
```json
{"start": 0, "end": 3, "front": true, "y": 900, "gap": -70, "lines": [
  {"t": "Don't",    "font": "didone", "color": "#FFFFFF", "size": 250, "shadow": 0.35, "dx": -150},
  {"t": "listen",   "font": "didone", "gradient": ["#6E1E3A", "#E36A3F"], "size": 270, "opacity": 0.86, "shadow": 0, "dx": 20},
  {"t": "to them.", "font": "didone", "color": "#FFFFFF", "size": 150, "shadow": 0.35, "dx": 170}]}
```

## 7 · "Atrás y adelante" (guardado el 2026-11-28)
- **Ref:** `referencias/estilos/7-atras-y-adelante.jpg` ("will rise **questions** … for *buyers,*")
- **Atrás** (detrás de la cabeza): la **idea principal**, que tiene que resaltar. Palabra grande en serif **itálica** con el degradado vino → naranja ("questions"), y encima, pegada, una frase corta en sans **bold blanca** ("will rise").
- **Adelante** (delante de la persona, a la altura del pecho): lo **secundario** o lo que va diciendo, como subtítulo grande: sans bold blanca + serif itálica blanca ("for / buyers,").
- Se arma con **dos capas al mismo tiempo**: una normal (detrás) y otra con `front: true` (adelante).
```json
{"start": 5, "end": 8, "overlap": 110, "gap": -150, "lines": [
  {"t": "will rise", "font": "sans_bold", "color": "#FFFFFF", "size": 110, "shadow": 0.45, "dx": -120},
  {"t": "questions", "font": "didone_italic", "gradient": ["#6E1E3A", "#E36A3F"], "size": 230, "opacity": 0.9, "shadow": 0}]},
{"start": 5, "end": 8, "front": true, "y": 1180, "gap": -95, "lines": [
  {"t": "for", "font": "sans_bold", "color": "#FFFFFF", "size": 100, "shadow": 0.5, "dx": -30},
  {"t": "buyers,", "font": "didone_italic", "color": "#FFFFFF", "size": 170, "shadow": 0.5, "dx": 40}]}
```
- Prueba de cómo salen con la herramienta: `referencias/estilos/6-7-demo-herramienta.jpg`.
- Opciones nuevas de línea: `"gradient": [color1, color2]`, `"opacity"` (0–1), `"dx"` (desplazamiento horizontal en px). Fuentes nuevas: `didone`, `didone_italic`, `sans_bold`.

---

## ⚠️ Tamaños para Reels / TikTok (regla del usuario, 2026-11-29: "los textos y títulos son muy grandes")
Usa SIEMPRE estos tamaños (cuadro de 1080×1920). Los valores de los ejemplos de arriba son anteriores y quedaron demasiado grandes.
- Bloque de texto: `"max_width": 760` (deja libre la columna de botones de la derecha) y `"min_top": 240` (no entra al encabezado de la app).
- Estilos 2/4/5: frase serif `max_size` 78, palabra grande `max_size` 165 (190 solo para 1–2 palabras como "DM" o "READY").
- Estilo 6: 120 / 150 (palabra del medio) / 82, `gap` -45, `dx` ±90.
- Estilo 7: atrás 72 (sans) + 175 (itálica con degradado); adelante 60 + 84.
- Números que cuentan: `max_size` 150.
- Animaciones en panel (940×330): ponerlas al 82% (≈770 px de ancho). Contador de razones: 150 px, en (24, 240). Iconos laterales: ≈80%.
- Plantilla completa: `proyectos/2026-11-28-tres-videos/generar_capas.py`.

---

## 8 · Texto en los lentes (guardado el 2026-12-01)
- **Ref:** `referencias/estilos/8-lentes-ref-a.jpg`, `-b.jpg`, `-c.png` ("COMING SOON" en los lentes)
- Una palabra corre de **derecha a izquierda** en **~3 segundos**, **solo dentro de las lunas** de unos lentes oscuros: no se ve sobre el marco ni en el puente de la nariz (se "esconde" entre un lente y otro).
- Letra: sans bold (Inter ExtraBold), en mayúsculas, alto de letra ≈ **55% del alto de la luna**, un poco abajo del centro. Blanca en la referencia; también **arcoíris** (cada letra de un color).
- Se hace desde una **foto fija**: `herramientas/lentes.py --image foto.jpg --box x0,y0,x1,y1 --text "JUST SOLD" --rainbow --seconds 3 --out salida.mp4`
  (`--box` = rectángulo que contiene los dos lentes; `--frame` grosor del marco en px; `--clean` borra lo que haya dentro de las lunas; `--zoom` acercamiento lento).

---

## 9 · "Bere edit" (guardado el 2026-12-02)
- **Ref:** `referencias/estilos/9-bere-a.jpg`, `-b.jpg`, `-c.jpg` (solo en la carpeta local) · ejemplo: `referencias/estilos/9-bere-ejemplo.json`
- **Bloque de 2–3 líneas, centrado, MUY apretado:** líneas casi tocándose y letras pegadas (espaciado negativo). Va **delante** de la persona: arriba de la cabeza (y≈430–560) o a la altura del pecho (y≈1350).
- **Dos colores en el mismo bloque, mezclados en la misma línea:**
  - palabras de enlace en **blanco**, minúsculas ("que está dejando", "el", "Una de las", "DEL") — Poppins Black, más pequeñas (~72%);
  - palabras clave en **amarillo dorado #EECB4A**, MAYÚSCULAS ("MERCADO INMOBILIARIO", "MAYORES OPORTUNIDADES", "13 DÍAS", "SEMINARIO") — Poppins Black, más grandes.
- **Sombra oscura suave** detrás de todas las letras.
- **Cada palabra aparece con un "pop"** (escala 1.25→1 en 0.14 s) en el momento en que se dice (usar los tiempos de `palabras.json`).
- **Título fijo arriba** opcional: blanco, MAYÚSCULAS, Montserrat ExtraBold ~50 px, 1–2 líneas, todo el video.
- Opcional: **b-roll de ciudad/casas como fondo** detrás de la persona (usar `"backgrounds"` de text_behind.py antes de aplicar el texto).
- Herramienta: `python3 herramientas/bere.py --input video_1080x1920.mp4 --spec bere.json --output salida.mp4`

- **Entrada de izquierda a derecha** (2026-12-10): en algunos bloques (`"enter": "lr"`) cada palabra entra con barrido de izquierda a derecha + leve deslizamiento, en vez del pop. Alternar tramos pop / izquierda-derecha.
- **Arriba de la cabeza** cuando hay pared libre: bloques de máx. 2 líneas, mismo tamaño 135 como máximo (ej. `proyectos/2026-12-10-bere/`).
- **ZONA SEGURA OBLIGATORIA (2026-12-10):** poner `"safe": [160, 270, 920, 520]` (x0, y0, x1, y1) en el spec de bere.py: el bloque se achica y se mueve solo para que las letras queden SIEMPRE dentro (contando el pop 1.25x y el deslizamiento izquierda→derecha). x ≤ 920 deja libre la columna de botones de TikTok/Reels; y ≥ 270 queda bajo la barra de arriba. Ajustar y1 al alto de la cabeza (o usar zona abajo, p. ej. [160, 1180, 920, 1480]).
- **Verificar antes de entregar:** `python3 proyectos/2026-12-10-bere/verificar.py spec.json` revisa todos los cuadros → debe decir "cuadros fuera: 0".

- **Imágenes de fondo** (2026-12-11, `proyectos/2026-12-11-bere/`): 2–3 imágenes que ilustran lo que dice (no cargar), cada una ~3–4 s, detrás de la persona en la parte de arriba (`text_behind.py` → `"backgrounds"` con `"fade_y": [820, 1100]`), zoom lento, parte de arriba oscurecida para que se lean los subtítulos.

- **Posición variando** (2026-12-12, `proyectos/2026-12-12-bere/`): `"safe"` por bloque, alternando pecho `[160, 960, 920, 1190]` y abajo `[160, 1220, 920, 1440]` (ajustar a la cara). Si el video YA trae texto propio, no poner subtítulos en esos segundos (detectar con conteo de píxeles blancos/amarillos y revisar a ojo).

### 9b · "Title degradado" (extra del Bere edit, guardado el 2026-12-10)
- **Título ARRIBA de los subtítulos**, en una zona que NO tape la cara (la usuaria dice más o menos dónde: `"y"`).
- La **palabra importante va GRANDE** (MAYÚSCULAS, ~170 px, se achica sola para caber en 900 px de ancho); el resto del título va pequeño en blanco arriba/abajo de ella.
- **Fuente gruesa y simple, sin remates, tipo Clash Display.** Si `marca/fuentes/ClashDisplay-Semibold.otf` existe se usa esa; si no, Inter Display ExtraBold (Fontshare está bloqueado en la nube → pedirle el archivo a la usuaria).
- **Degradado amarillo**: amarillo fuerte (#F7BE18) en las puntas → casi blanco (#FFFBE8) en el medio, + **sombra oscura suave alrededor**.
- **Entrada con rebote**: cae desde arriba, se pasa ~35 px de su lugar y regresa (como pelota, ~0.6 s). Sale con fade corto.
- Dura **desde que se dice hasta la palabra que diga la usuaria** (`"desde"`/`"hasta"` con `--words`).
- **Va de la mano con los subtítulos:** las palabras del título NO salen en los subtítulos (`--words-out` genera el palabras.json filtrado).
- **Subtítulos de abajo igual que el 2026-12-06** (blanco + palabras en amarillo/dorado, mismo pop): `captions.py --size 62 --y 1330 --max-words 4 --keywords ...`.
- Uso:
  ```
  python3 herramientas/bere.py --input v.mp4 --spec titulo.json --words palabras.json --words-out palabras_sin_titulo.json --output t.mp4
  python3 <skill>/captions.py --words palabras_sin_titulo.json --keywords "..." --style marca/estilo.md --fontsdir marca/fuentes --size 62 --y 1330 --max-words 4 --output subs.ass --burn t.mp4 --burn-out final.mp4
  ```
  `titulo.json`: `{"titles":[{"text":"la legislación","big":"legislación","y":1060,"size":170,"desde":"la","hasta":"negocio"}]}`

### 9c · Opciones nuevas del Bere edit (2026-12-14)
- `"accent": "#3EE0C8"` en el spec → las palabras resaltadas salen en **verde agua** en vez de amarillo (pedido del usuario: "en vez de amarillo blanco, usa verde agua y blanco").
- Títulos: `"grad": [color_puntas, color_centro]`, `"max_w"` (ancho máximo), `"size_small"`, `"pulses": [t, …]` (el título crece un poco y regresa cuando dice la palabra).
- **Preguntas completas antes de que las diga** (videos de preguntas y respuestas): todas las palabras de la pregunta con el mismo tiempo (`comun.py` → `Armador.lines(..., todo_en=t)`), ~0.4 s antes de que empiece a hablar, para que la gente alcance a leer; las respuestas van palabra por palabra.
- Sobre pared clara, el Bere va a la altura del pecho (polo azul marino = mejor contraste). Ejemplos: `proyectos/2026-12-14-cinco/armar4.py` y `armar5.py`.

## 10 · Lista numerada arriba (2026-12-14)
- Cuando enumera cosas ("one… number two… and three…"), arriba (y ≈ 290–590, x 150–910) va una lista de tarjetas blancas con número: cada punto entra deslizándose cuando lo dice y se queda; el nuevo resalta y los anteriores se atenúan un poco.
- Mientras dice el punto de la lista, **no** van subtítulos (no duplicar).
- Herramienta: `herramientas/lista.py --input in.mp4 --spec lista.json --output out.mp4`. Ejemplo: `proyectos/2026-12-14-cinco/armar3.py`.
