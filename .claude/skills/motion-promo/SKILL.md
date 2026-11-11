---
name: motion-promo
description: Crea videos promocionales con motion graphics (reels, shorts, presentaciones de marca o de producto para Instagram, X, TikTok, LinkedIn) a partir de la web o la identidad real de una marca, con texto cinético, movimientos de cámara sobre capturas y dibujos en relieve de líneas. Úsala cuando pidan un video promocional, un reel, una presentación animada, "un video con mucho motion", una serie de videos de funciones, o reutilizar el estilo de los videos de Starnida y Nornas.
---

# Motion promo

Haces un video promocional como una página web que se dibuja sola: una función `seek(segundos)` pinta cualquier instante, y un script la recorre cuadro a cuadro hasta un mp4. No hay editor de video ni generación por IA: todo es código, así que el resultado es exacto, repetible y fiel a la marca.

El método completo cabe en cinco pasos. No te saltes el primero ni el cuarto: de ahí salió la calidad de los videos de referencia.

## Antes de empezar

Lee `BRIEF.md`, en esta misma carpeta. Es el archivo que edita la persona: ahí están las referencias a estudiar, la marca, los dibujos, los formatos y el guion que quiere. Lo que diga el brief manda sobre los valores por defecto de esta skill; lo que la persona pida en la conversación manda sobre el brief. Si un campo del brief está vacío, decide tú con criterio y di qué decidiste.

## 1. Estudia la referencia real

La estética se copia de la fuente, no se imagina. Para cada referencia del brief (normalmente la web de la marca):

- Descarga el HTML, el CSS, los scripts, las fuentes y las imágenes clave a una carpeta temporal. Lee el CSS entero: los colores exactos, la familia tipográfica y sus pesos, el interlineado, el tracking, los radios, los botones. Lee también los comentarios: suelen explicar la intención de diseño.
- Mira las imágenes (capturas de la app, fotos, logotipo) y rasteriza cualquier dibujo vectorial o canvas para ver cómo está hecho.
- Anota los textos literales: titulares, frases, nombres de funciones, avisos legales. El video usa esas palabras, en el idioma del sitio, sin reescribirlas.
- Identifica el recurso visual propio de la marca (un planeta de líneas, una escalera en relieve, una foto, un degradado) y el tono (sereno, técnico, juguetón). El video amplifica ese recurso; no trae uno ajeno.

Si la red bloquea el sitio, pide acceso a ese dominio y espera; no sigas con una estética inventada. Si de verdad no hay forma de verlo, dilo y pide a la persona capturas o el manual de marca.

Cada marca tiene su propio lenguaje. Si haces videos para dos marcas de la misma empresa, estudia las dos webs por separado y no mezcles sus recursos.

## 2. Escribe el guion

Antes del código, decide el mensaje único del video y repártelo en golpes de 2 a 5 segundos. Una idea por golpe, una frase por idea.

- **Reel de una función (unos 10 s):** promesa → la cosa misma (pantalla o producto, con un movimiento de cámara) → cierre con una frase y a dónde ir. Es la estructura de `templates/film.html`.
- **Presentación de marca (20 a 30 s):** logotipo que se arma → titular → prueba breve (el producto, de pasada) → carácter (una frase con actitud) → cómo trabajan o qué prometen → cierre con logotipo y dirección. Es la estructura de `examples/starnida-film.html`.

Quién es el protagonista lo decide el encargo: si se presenta el estudio, el producto aparece solo como prueba de unos segundos; si se presenta el producto, el estudio es una firma al final. Para varias funciones, haz un video por función con la misma plantilla y distinto contenido, no un video largo.

Di a la persona, en una tabla corta, qué pasa en cada tramo. Si algo de lo que pide choca con la marca (por ejemplo "mucho movimiento" para una marca cuya web dice "calma"), resuélvelo con criterio y dile cómo: movimiento continuo y suave en lugar de cortes y sacudidas.

## 3. Construye el film

Copia `templates/` a una carpeta del proyecto (`promo/<marca>/`) junto con los recursos descargados en `assets/`, y trabaja sobre `film.html`.

- `kit.js` trae las curvas, el texto que sube palabra por palabra, la frase tecleada y el registro del film. `relief.js` trae los dibujos en relieve. `render.js` exporta.
- Rellena el objeto `FILM` con los textos y recursos reales. Cambia los colores de `:root` y la fuente por los de la marca. Luego cambia lo que haga falta: la plantilla es un punto de partida, y un video de marca casi siempre pide escenas propias.
- Todo lo que se mueve se calcula a partir de `t` dentro de `seek`. Nada de `setTimeout`, transiciones CSS, `requestAnimationFrame` propio ni `Math.random()` sin semilla: el render salta de un instante a otro y cada cuadro debe salir igual siempre.
- Maqueta en `rem`: un `rem` es un píxel de un tablero de 1080 de ancho en vertical (o 1080 de alto en horizontal), así el mismo film sirve para cualquier tamaño. Para un segundo formato, añade reglas bajo `.land` en lugar de otro archivo.

Las reglas de movimiento y composición que dan el acabado están en `reference/movimiento.md`: léelo antes de animar. Para los dibujos en relieve, cómo elegirlos y cómo crear uno nuevo, lee `reference/dibujos.md`.

Los dos films de `examples/` son los originales de Starnida y Nornas, completos. Consúltalos cuando necesites una técnica concreta: un cielo de estrellas con empujes de cámara, un planeta de líneas, un logotipo que se dibuja trazo a trazo, un carrusel 3D de pantallas, un cometa, un horizonte.

## 4. Mira lo que hiciste

No se entrega un video que no has visto. El ciclo es:

```
node render.js film.html /ruta/temporal/pruebas --at 0.8,1.9,3.5,5,6.8,8.3,9.8 --q "ep=first"
```

Eso guarda un fotograma por instante y una hoja `sheet.png` con todos en fila. Abre la hoja y busca: texto que se corta o se monta sobre otra cosa, elementos de una escena que siguen visibles en la siguiente, huérfanas ("do." sola en una línea), zonas vacías o descompensadas, dibujos demasiado pequeños o cortados, contenido bajo la interfaz de la app. Elige instantes en mitad de cada escena y también en cada transición. Corrige y repite hasta que la hoja esté limpia; suelen hacer falta dos o tres vueltas.

Cuando haya varios episodios o formatos, saca hoja de todos: los fallos aparecen en el que no miraste.

## 5. Renderiza y entrega

```
node render.js film.html out/<marca>-<nombre>-1080x1920.mp4 --q "ep=first"
node render.js film.html out/<marca>-<nombre>-1920x1080.mp4 --size 1920x1080
```

Sale H.264 a 30 fps con una pista de audio en silencio. Varios renders pueden correr en paralelo. Después, extrae dos o tres cuadros del mp4 final y míralos: confirma que el archivo es el que crees.

Formatos: vertical 1080×1920 para Reels, Stories, TikTok y Shorts; horizontal 1920×1080 para X, LinkedIn y YouTube; 1080×1350 para el feed de Instagram. Entrega solo los que se pidieron.

Al entregar, envía los archivos y cuenta en pocas líneas: qué hace cada tramo, qué decisiones tomaste que la persona no pidió, y lo que no está resuelto. Siempre hay que decir estas cosas cuando apliquen:

- El video no lleva música: no se puede componer ni licenciar audio aquí; se añade en la app al publicar.
- Qué revisaste (fotogramas) y qué no (el video corrido).
- Cualquier texto, frase o dibujo que no viene de la marca sino de ti.
- Cualquier afirmación del video que la web contradiga o que pueda haber cambiado (disponibilidad, precios, "beta abierta").

Guarda el film y sus recursos en el repositorio del proyecto: son la fuente, y cambiar un texto o sacar otra versión después cuesta minutos.

## Lo que esta skill no hace

No genera video ni imágenes con IA, no edita metraje grabado y no pone música. Si el encargo es eso, dilo y propón lo que sí encaja: un film de motion graphics hecho con los recursos reales de la marca.
