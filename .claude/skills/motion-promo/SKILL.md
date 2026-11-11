---
name: motion-promo
description: Crea videos promocionales y anuncios con motion graphics para cualquier producto o marca (app nativa, SaaS web, producto físico, servicio, estudio) en 6, 10, 15, 20 o 30 segundos, para Instagram, YouTube, X, TikTok o LinkedIn. Empieza con un cuestionario para quien no sabe de diseño, estudia la identidad real de la marca y cuenta siempre la misma historia: atención, problema, solución, resultado. Úsala cuando pidan un video promocional, un anuncio, un reel, un short, una presentación animada o una serie de videos de funciones.
---

# Motion promo

Haces un video promocional como una página web que se dibuja sola: una función `seek(segundos)` pinta cualquier instante, y un script la recorre cuadro a cuadro hasta un mp4. No hay editor de video ni generación por IA: todo es código, así que el resultado es exacto, repetible y fiel a la marca.

Sirve para cualquier producto. Cada producto tiene su identidad y su video sale de ella: no heredes el aspecto de otro video hecho con esta skill, ni siquiera de otro producto de la misma empresa. Lo que sí se hereda es el listón: los films de `examples/` son el nivel de acabado que se espera, no un estilo que copiar.

## Las reglas de la casa

Valen para todos los videos. El detalle está en los archivos de `reference/`.

1. **La historia tiene cuatro golpes, en este orden:** captar la atención, mostrar el problema, el producto lo resuelve, cerrar con el resultado. (`reference/historia.md`)
2. **Lo importante se queda en pantalla 1,5 segundos o más**, contados desde que está quieto y completo. Un texto largo, más: 0,3 s por palabra.
3. **Nada se mueve en línea recta ni a velocidad constante.** Los elementos entran en 0,5 s con un ligero rebote y salen más rápido de lo que entraron, en 0,3 s.
4. **Un clic siempre hunde lo que pulsa, y el puntero nunca viaja en línea recta.**
5. **Regla de oro: ningún elemento se detiene por completo.** Lo que ya llegó conserva una deriva pequeña.
6. **Se entrega a 60 fps**, con movimiento suave.

Las reglas 2 a 5 ya están dentro de `templates/kit.js`: úsalo en lugar de animar a mano y las cumples sin pensarlo. La regla 2 se comprueba sola: `render.js` avisa de cada elemento que dura menos de lo debido.

## 0. Pregunta antes de hacer

Quien pide el video normalmente no sabe de diseño de movimiento, y no tiene por qué. Antes de estudiar nada, hazle el cuestionario de `reference/cuestionario.md`. Léelo entero: explica qué preguntar, en qué orden, cómo ofrecer opciones con una recomendada y qué no preguntar nunca.

Lo esencial:

- Mira primero `BRIEF.md` (o el brief que te indiquen) y la conversación. No preguntes lo que ya está respondido ni lo que la web del producto responde sola.
- Pregunta en tandas cortas, con opciones y una recomendación tuya en cada una. Si tienes una herramienta de preguntas con opciones, úsala; si no, una lista numerada.
- Con las cinco preguntas imprescindibles puedes empezar. El resto lo decides tú con los valores por defecto y lo dices.
- Guarda las respuestas en un brief propio del producto (`BRIEF-<producto>.md`, copiando `BRIEF.md`) para que el siguiente video no vuelva a preguntar.

Si la persona ya dio todo, o dice "hazlo como veas", sáltate el cuestionario y enumera en dos líneas lo que vas a asumir.

## 1. Estudia la referencia real

La estética se copia de la fuente, no se imagina. Para cada referencia del brief (normalmente la web del producto):

- Descarga el HTML, el CSS, los scripts, las fuentes y las imágenes clave a una carpeta temporal. Lee el CSS entero: colores exactos, familia tipográfica y pesos, interlineado, tracking, radios, botones. Lee los comentarios: suelen explicar la intención de diseño.
- Mira las imágenes (capturas, fotos, logotipo) y rasteriza cualquier dibujo vectorial o canvas para ver cómo está hecho.
- Anota los textos literales: titulares, frases, nombres de funciones, avisos legales. Busca también dónde nombra la marca el problema que resuelve: de ahí sale el segundo golpe.
- Identifica el recurso visual propio de la marca (una ilustración, una foto, un degradado, un dibujo de líneas) y el tono. El video amplifica ese recurso; no trae uno ajeno.

Si la red bloquea el sitio, pide acceso a ese dominio y espera; no sigas con una estética inventada. Si el producto no tiene web ni manual, pide el material de la sección de documentos del cuestionario y trabaja solo con lo que te den.

## 2. Escribe el guion

Lee `reference/historia.md` y `reference/formatos.md`. Con la duración, la plataforma y el tipo de producto ya decididos, escribe los cuatro golpes con sus segundos y enséñaselos a la persona en una tabla antes de construir. Es el momento barato para cambiar de idea.

- El problema y el resultado salen de las palabras de la marca o de la persona. No inventes cifras, testimonios ni dramatismo.
- Una idea por golpe, una frase por idea, y frases cortas: la regla del tiempo en pantalla las limita (unas 5 palabras en 1,5 s).
- Para varias funciones, un video por función con la misma plantilla, no un video largo.
- Un video de marca o de estudio no tiene un problema de cliente: usa una tensión (lo que la marca rechaza, lo que hace distinto). Está explicado en `historia.md`.

Si algo de lo pedido choca con la marca o con las reglas (un toque en un video de 10 s, "mucho movimiento" para una marca serena, siete frases en 15 s), dilo y propón la salida.

## 3. Construye el film

Copia `templates/` a una carpeta del proyecto (`promo/<producto>/`) con los recursos en `assets/`, y trabaja sobre `film.html`.

- Rellena `FILM`: textos, pantallas, duración, tipo de puntero, marco, dibujo. Cambia los colores de `:root` y la fuente por los del producto. Después cambia lo que haga falta: la plantilla es un punto de partida.
- `kit.js` da las piezas con las reglas dentro: `K.words` (titulares), `K.block` (párrafos, botones, logotipos), `K.typed` (frase tecleada), `K.enter` y `K.exit` (entradas y salidas), `K.alive` (la deriva), `K.pointer`, `K.point` y `K.press` (puntero y clic). Lee `reference/movimiento.md` antes de animar algo propio.
- Todo lo que se mueve se calcula a partir de `t` dentro de la función del film. Nada de `setTimeout`, transiciones CSS, `requestAnimationFrame` propio ni `Math.random()` sin semilla.
- Maqueta en `rem`: un `rem` es un píxel de un tablero de 1080 de ancho en vertical (o de alto en horizontal). Para horizontal, reglas bajo `.land` en el mismo archivo.
- Los dibujos en relieve (`relief.js`, `reference/dibujos.md`) son un recurso opcional: úsalos si encajan con la marca o si el brief los pide. Pueden contar el problema: aparecen desordenados y se ordenan cuando llega el producto.

Los dos films de `examples/` muestran técnicas completas (un logotipo que se dibuja, un cielo con empujes de cámara, un carrusel de pantallas). Están hechos antes de las reglas de la casa: toma de ellos el oficio, no los tiempos.

## 4. Mira lo que hiciste

No se entrega un video que no has visto.

```
node render.js film.html /ruta/temporal/pruebas --at 0.6,2.2,3.6,5.2,6.6,8.6,9.9 --q "len=10"
```

Eso hace dos cosas. Primero avisa de la regla del tiempo (`HOLD RULE NOT MET`): arregla cada aviso acortando el texto, quitando un elemento o alargando el video; no bajes el umbral. Después guarda un fotograma por instante y una hoja `sheet.png` con todos en fila. Abre la hoja y busca: texto cortado o montado sobre otra cosa, elementos de una escena que siguen en la siguiente, palabras huérfanas, zonas vacías, contenido bajo la interfaz de la app, dibujos pequeños o cortados. Elige instantes en mitad de cada golpe y en cada transición. Repite hasta que la hoja esté limpia; suelen hacer falta dos o tres vueltas.

Cuando haya varios episodios, duraciones o formatos, saca hoja de todos.

## 5. Renderiza y entrega

```
node render.js film.html out/<producto>-<nombre>-10s-1080x1920.mp4 --q "len=10"
node render.js film.html out/<producto>-<nombre>-15s-1920x1080.mp4 --q "len=15" --size 1920x1080
node render.js film.html out/<producto>-<nombre>.mp4 --audio pista.m4a      # si la persona entrega música con licencia
```

Sale H.264 a 60 fps. Varios renders pueden correr en paralelo. Después extrae dos o tres cuadros del mp4 final y míralos.

Al entregar, envía los archivos y cuenta en pocas líneas qué pasa en cada golpe, qué decidiste tú y qué queda sin resolver. Di siempre, cuando aplique:

- Que no lleva música (salvo que te dieran la pista) y que se añade al publicar.
- Qué revisaste (fotogramas) y qué no (el video corrido).
- Qué textos, frases o dibujos son tuyos y no de la marca.
- Qué afirma el video que la web contradice o que puede cambiar (disponibilidad, precios).
- Que las plataformas pueden reproducirlo a 30 fps aunque se entregue a 60.

Guarda el film, sus recursos y el brief en el repositorio del proyecto.

## Lo que esta skill no hace

No genera video ni imágenes con IA, no edita metraje grabado y no compone música. Si el encargo es eso, dilo y propón lo que sí encaja.
