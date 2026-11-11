# La historia

Todos los videos cuentan lo mismo, en este orden:

1. **Captar la atención.** Una frase o una imagen que haga parar el dedo.
2. **Mostrar el problema.** Lo que le pasa al cliente hoy, con sus palabras.
3. **El producto lo resuelve.** El producto en pantalla, haciendo justo eso.
4. **Cerrar con el resultado.** Lo que la persona gana. Después, a dónde ir.

## Qué va en cada golpe

**1. Atención.** Tiene que funcionar en el primer segundo y sin sonido. Sirve una pregunta que el cliente se hace, una afirmación que le sorprende, o el propio problema dicho sin rodeos. No sirve el logotipo ni "Presentamos…": a nadie le importa todavía quién habla. La marca va pequeña en una esquina.

**2. Problema.** Una sola frase, concreta y reconocible: "Las facturas llegan antes de que las veas venir", no "La gestión financiera es compleja". Sale de la web de la marca o de la respuesta del cuestionario. Se nombra, no se dramatiza: sin miedo, sin cifras inventadas, sin hablar mal de un competidor con nombre. Visualmente es el momento del desorden: piezas fuera de sitio, una lista que no cuadra, una pantalla ajena y gris.

**3. Solución.** Entra el producto y el desorden se ordena, a la vez. Su nombre, una línea de qué hace, y la pantalla o la imagen con la cámara yendo al detalle que demuestra la frase. Un detalle por pantalla si la pantalla dura menos de 7,5 s; dos si dura más. Un toque o un clic solo si hay captura de antes y de después y el tiempo lo permite.

**4. Resultado.** No es la llamada a la acción: es lo que la persona tiene ahora. "1.406 $ libres hasta el viernes" es un resultado; "Descarga la app" es una instrucción. Primero el resultado, en una frase, y después el logotipo y la dirección. El último plano se sostiene.

## Los tiempos, por duración

Con lo importante 1,5 s en pantalla, entradas de 0,5 s y salidas de 0,3 s, esto es lo que cabe. Son los planes de `templates/film.html`.

| Duración | Atención | Problema | Solución | Resultado | Qué cabe |
|---|---|---|---|---|---|
| **6 s** | 0–2,2 (es el problema) | — | 2–4,2 | 4–6 | Una frase, una imagen del producto, logotipo y dirección. Sin toques ni detalles. |
| **10 s** | 0–2,9 (es el problema) | — | 2,8–6,9 | 6,8–10 | Una pantalla con un detalle. El gancho tiene que nombrar el problema. Un toque no cabe. |
| **15 s** | 0–2,9 | 2,8–6,1 | 6–11 | 10,9–15 | Los cuatro golpes separados. Una pantalla, un detalle, y un toque si hay captura de después. |
| **20 s** | 0–3,1 | 3–6,9 | 6,8–15,2 | 15–20 | Una pantalla con dos detalles y toque, o dos pantallas con un detalle cada una. |
| **30 s** | 0–3,4 | 3,3–8,4 | 8,3–23,2 | 23–30 | Hasta tres pantallas, o dos con toque. El problema puede llevar dos frases. Cierre más largo. |

- En 6 y 10 s el gancho y el problema son la misma frase. Es lo normal en formatos cortos y suele ser mejor gancho.
- Si el contenido no cabe en la duración elegida, quita contenido o sube de duración. No acortes los tiempos en pantalla.
- Cuántas palabras caben: unas 5 en 1,5 s, y 0,3 s más por cada palabra extra. Un titular de 7 palabras necesita 2,1 s quieto. `render.js` lo comprueba.
- La plantilla trae los planes de 10, 15, 20 y 30 s. Para 6 s, o para otra duración, añade un plan a `PLANS` con la misma lógica.

## Cuando no hay un problema de cliente

Un video que presenta una marca, un estudio o un lanzamiento no resuelve un problema concreto, y forzarlo produce un problema falso. La estructura se mantiene cambiando el segundo golpe por una **tensión**: lo que la marca rechaza o lo que hace distinto.

| Golpe | Producto o función | Marca o estudio |
|---|---|---|
| Atención | El problema o una pregunta | Lo que la marca hace, en una frase |
| Problema | Lo que le pasa al cliente | La tensión: "Lo serio no tiene que ser aburrido" |
| Solución | El producto resolviéndolo | Cómo trabajan, y el producto de pasada, como prueba |
| Resultado | Lo que la persona gana | Lo que prometen, y dónde encontrarlos |

Quién es el protagonista lo decide el encargo. Si se presenta el estudio, el producto aparece unos segundos como prueba; si se presenta el producto, el estudio es una firma al final.

## El texto

- Las palabras son de la marca o del cliente. Si escribes una frase tú, dilo al entregar.
- Segunda persona, presente, frases completas y cortas.
- Sin superlativos que no se puedan demostrar ("el mejor", "el número uno").
- Los avisos que la web pone junto a ese contenido van también en el video (datos de ejemplo, marcas registradas, disponibilidad).

## Dos ganchos

En anuncios de pago lo habitual es probar el mismo video con dos comienzos. El film lo permite sin duplicar nada: dos episodios en `FILM.episodes` que solo cambian `hook`, y un render de cada uno.
