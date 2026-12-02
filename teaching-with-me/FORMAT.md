# Teaching with me: formato de la serie

Videos explicativos verticales (1080×1920) que construyen algo de la casa paso a paso: cimientos, sistema séptico, mitigación de radón, techo, etc. Referencia: el guion del techo ("If you lay flat boards across the top of your walls, you have a roof…"), abajo.

## 1. Decisiones del creador

| Tema | Decisión |
|---|---|
| Idioma del guion | Solo inglés |
| Voz | Voz de IA (Kokoro `am_michael`) por ahora; ElevenLabs si el creador lo paga |
| Animación | La hace Claude en código |
| Estilo visual | Varía por tema; Claude recomienda el mejor (sección 4) |
| Personajes | Sin presentador ni protagonista. Una **pareja de dueños de casa** aparece solo en algunos problemas y hace gestos grandes para llamar la atención (se asusta, señala, abre un paraguas, se tapa la nariz…). Nunca narra. |
| Datos | Pensilvania / Poconos (radón, sépticos, profundidad de congelación, nieve, etc.) |
| Final | Remate puro: "Congratulations, you just built a ___." y el logo de Ashwood. Sin llamada a comentar ni frase de agente. |
| Duración | Variable: la marca la lógica. Tantos pares problema→solución como tengan sentido, ni uno de relleno. |

## 2. La fórmula del guion

1. **Primera línea = la solución más ingenua**, en una frase: "If you ___, you have a ___." Un niño la entiende.
2. **Cadena But / So.** Cada paso:
   - "But [problema con una consecuencia que se ve]." (se pudre, se inunda, se agrieta, huele…)
   - "So, you [acción física en palabras simples]."
   - "This is a ___." El nombre técnico va **al final**, en una frase de 2 a 5 palabras.
3. **Cada problema sale de lo que ya se construyó** (lo causa o lo deja sin resolver). Nunca salta a un tema nuevo sin conexión: eso es lo que mantiene la lógica y a la gente enganchada.
4. **Los problemas escalan:** primero los obvios y luego los escondidos. Al menos uno es una cadena de física en 2–3 pasos (como el ice dam). A veces el nombre es del problema, no de la solución ("This is an ice dam.").
5. **Comparaciones de la vida diaria o la naturaleza** ("like the scales of a fish"), como máximo una cada 2–3 pasos.
6. **Un dato que choca, más o menos a la mitad,** verdadero y comprobable ("as much as 10 cars"). Es el momento visual más grande del video.
7. **Un giro cerca del final** que cambia cómo ves algo cotidiano ("those pretty icicles… are your heating bill").
8. **Remate:** una lista rápida de 1–2 piezas finales ("Add a ridge cap and a weather vane.") y luego "Congratulations, you just built a ___."
9. **Siempre "you"**, nunca "I" ni "we". Frases de 3–15 palabras, vocabulario de un niño de 10 años; el término técnico solo después de la acción.
10. **Ritmo:** unas 200 palabras por minuto, un término nuevo cada ~8–12 s.
11. **Exactitud:** cada número se verifica y, cuando sirve, se usa el dato local de PA/Poconos. Nada exagerado que sea falso.

## 3. Qué entrega Claude por cada tema

1. **El guion** en inglés, una línea por paso, con cada término en **negrita**.
2. **Guía visual breve**, una línea por paso, en el formato del ejemplo:
   - tiempo;
   - qué se ve y qué hace la cámara;
   - las palabras en pantalla;
   - si la pareja reacciona y cómo;
   - el momento del dato que choca, marcado.
3. **El estilo recomendado** para ese tema y por qué, en una línea.
4. **Notas de datos:** de dónde sale cada número, corto.

Cuando el creador aprueba el guion, Claude hace el video.

## 4. Estilos recomendados (librería Lemo-Opuscar)

| Estilo | Cómo se ve | Mejor para |
|---|---|---|
| Isometric Infographic (`iso-infographic`) | Una maqueta isométrica flotante con el corte del suelo visible; las cosas se abren para mostrar su interior; los números se dibujan con íconos repetidos (10 carros = 10 íconos de carro) | Cimientos, séptico, radón, pozos, drenaje: todo lo que pasa bajo tierra |
| Color-coded Mechanism (`precise-mechanism`) | 3D con un color por sistema; corta, separa en capas y sigue el camino del agua o del aire | Séptico, radón, calefacción, plomería |
| Low-poly Island (`lowpoly-island`) | Mundo 3D de bloques; cada pieza cae con un rebote y una nota musical | Lo que se construye pieza por pieza: techo, deck, estructura |
| Mid-century Cartoon (`midcentury-toon`) | La caricatura retro de los scripts 3 y 5 | Continuidad de la serie; la pareja puede actuar con más expresión |
| Paper Pop-up (`paper-popup`) | Las piezas se levantan de un libro sobre un escritorio real | Temas más ligeros |

La pareja se dibuja en el estilo de cada video: figuras simples con gestos grandes que se leen aunque sean pequeñas.

## 5. Guion de referencia (el techo)

> If you lay flat boards across the top of your walls, you have a roof. But the rain sits on top, puddles, and drips through every gap. So, you tilt the boards into a slope and the water runs off. But it still sneaks through the cracks between the boards. So, you nail down small flat tiles, each row overlapping the one below, like the scales of a fish. These are shingles. But a strong wind blows the rain up underneath them. So, you roll out a waterproof sheet first. This is underlayment. But now, the water curls around the edge and rots the wood below. So, you bend a strip of metal over the edge. This is a drip edge. But all that water pours off and digs a trench right next to your walls. So, you hang a trough under the edge and run a pipe down the corner. This is a gutter. But one big snowfall can weigh as much as 10 cars. The roof sags and shoves your walls apart. So, you tie the bottom of each pair of rafters together into a triangle. This is a truss. But the warm air from your house heats the roof from below. The snow melts, runs down to the cold edge, and freezes into a wall of ice that pushes water back under your shingles. This is an ice dam. So, you lay a thick blanket of insulation on the attic floor and let cold air flow in at the bottom and out at the top. These are roof vents. But your chimney still leaks because water runs straight down the gap beside it. So, you fold metal around its base. This is flashing. And those pretty icicles? They are not winter decoration. They are your heating bill, hanging off the roof. Add a ridge cap and a weather vane. Congratulations, you just built a roof.

**En números:**
- unas 315 palabras en 89 s;
- 9 términos técnicos;
- el dato que choca ("10 cars") cae en el segundo 41 de 89.
