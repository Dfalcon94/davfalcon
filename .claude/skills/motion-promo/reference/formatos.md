# Formatos: plataforma, duración, dispositivo y tipo de producto

## Qué duración elegir

10, 20 y 30 s son duraciones razonables para publicaciones normales. Los anuncios de pago tienen sus propias casillas, y las dos más usadas son 6 y 15 s. Por eso la skill trabaja con cinco:

| Duración | Para qué sirve | Dónde encaja |
|---|---|---|
| **6 s** | Recordar la marca o una sola idea a quien ya la conoce | Anuncio corto de YouTube que no se puede saltar; refuerzo en cualquier red |
| **10 s** | Una función, un mensaje | Publicación normal en Reels, TikTok, Shorts o X |
| **15 s** | La historia completa en su versión mínima. La más versátil | Anuncio en Reels, Stories y TikTok; anuncio de YouTube que no se puede saltar |
| **20 s** | La historia con una demostración algo más larga | Publicación normal; anuncio de YouTube que se puede saltar |
| **30 s** | Presentar un producto o una marca a quien no la conoce | Anuncio de YouTube que se puede saltar; LinkedIn; web propia |

Si la persona no sabe, 15 s. Si es una serie de funciones, 10 s cada una. En los anuncios de YouTube que se pueden saltar, el botón de saltar aparece a los 5 s: la atención y el problema tienen que haber pasado antes.

**Los límites exactos de cada plataforma cambian varias veces al año.** Esta tabla sirve para decidir; antes de entregar un anuncio de pago, comprueba la especificación vigente en la ayuda de la plataforma o pídesela a la persona.

## Tamaño y zonas seguras

| Dónde | Tamaño | Orientación | Zona segura (en el tablero de 1080) |
|---|---|---|---|
| Reels, Stories, TikTok, Shorts | 1080×1920 | Vertical | 84–996 de ancho, 150–1560 de alto: arriba va la cabecera; abajo y a la derecha, botones y texto |
| Feed de Instagram | 1080×1350 | Vertical corto | Margen de 84 por todos los lados |
| YouTube, X, LinkedIn, web | 1920×1080 | Horizontal | Margen de 120; abajo, 110 libres para la barra de reproducción |
| Cuadrado (feeds mixtos) | 1080×1080 | Cuadrado | Margen de 84 |

Por defecto, vertical 1080×1920. Añade horizontal solo si se publica en YouTube, X, LinkedIn o una web. Un mismo film sirve para los dos con reglas `.land`; no estires ni recortes un render para sacar el otro.

## 60 fotogramas por segundo

Se entrega a 60 fps (`render.js` lo hace por defecto). Tenlo en cuenta:

- YouTube y X conservan los 60. Instagram y TikTok suelen reproducir a 30 aunque se suba a 60, así que cada movimiento tiene que verse bien también a 30: nada tan rápido que dependa de los fotogramas intermedios.
- La suavidad no sale solo de los fotogramas: sale de las curvas y de que nada se pare en seco. Un movimiento mal resuelto a 60 fps sigue siendo malo.
- Un render a 60 tarda el doble que a 30 (unos 3 s de espera por segundo de video). Para las hojas de prueba da igual: son fotogramas sueltos.
- Si una plataforma o un cliente pide 30, `--fps 30`. El film es el mismo.

## Móvil u ordenador

Depende de dónde se usa el producto, no de dónde se ve el anuncio (casi todo se ve en el móvil).

| | App de móvil | Web o SaaS | Escritorio |
|---|---|---|---|
| Cómo se enseña | Captura dentro de un teléfono | Captura dentro de una ventana de navegador (`frame: "browser"`) | Captura dentro de una ventana de aplicación |
| Puntero | Dedo: un punto translúcido con una onda al tocar (`pointer: "touch"`) | Cursor de flecha (`pointer: "cursor"`) | Cursor de flecha |
| Capturas | Verticales, de un teléfono real o del simulador, con la barra de estado limpia | Horizontales, a 1440 de ancho o más, sin marcadores ni extensiones a la vista | Igual que web |
| En un video vertical | La pantalla entra entera y la cámara se acerca | La ventana es más ancha que el video: la cámara se acerca más y recorre | Igual que web |
| En un video horizontal | El teléfono a un lado, el texto al otro | La ventana grande, el texto encima o al lado | Igual que web |

- En un teléfono no hay cursor. Nunca pongas una flecha sobre una app de móvil.
- Un producto que existe en móvil y en web: enseña el que usa el público del anuncio, o haz dos versiones.
- Las capturas de web suelen tener texto pequeño. No intentes que se lea todo: lleva la cámara a una zona y deja que el resto sea contexto.

## Otros tipos de producto

- **Producto físico:** fotos o renders con fondo limpio en lugar de capturas. La "cámara" es la misma: entra, se acerca al detalle, cruza a otro. Sin puntero.
- **Servicio:** no hay pantalla que enseñar. El tercer golpe se cuenta con texto y con un dibujo que pasa del desorden al orden; deja `img` vacío en la plantilla y el dibujo se queda como protagonista.
- **Marca o estudio:** el protagonista es la marca. El producto, si aparece, lo hace unos segundos como prueba. Mira "Cuando no hay un problema de cliente" en `historia.md`.

## Clics y toques

Un clic solo tiene sentido si provoca algo. Hacen falta dos capturas, la de antes y la de después (`img` y `after`), o reconstruir esa parte de la interfaz en HTML. Sin eso, no pongas puntero.

Con capturas, lo que se hunde al pulsar es la pantalla entera, muy poco. Para que se hunda solo el botón hay que dibujar el botón en HTML encima de la captura; hazlo cuando el toque sea el centro del video.

Un toque necesita unos 3 s entre la llegada del puntero, la pulsación y el resultado quieto en pantalla. No cabe en 10 s; `render.js` avisa si lo intentas.

## Música

La skill no compone ni consigue música. Dos caminos:

- La persona añade el audio al publicar, desde la biblioteca de la red. Es lo normal en publicaciones.
- La persona entrega una pista con licencia y se monta con `--audio`. Es lo normal en anuncios de pago, donde las bibliotecas de las redes no se pueden usar.

En los dos casos el video tiene que entenderse sin sonido.
