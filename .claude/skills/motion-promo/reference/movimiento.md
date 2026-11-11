# Movimiento y composición

Los valores de este archivo están probados en los videos de referencia. Úsalos como punto de partida y ajústalos al tono de la marca.

## Ritmo

- Una escena dura de 2 a 5 segundos. Menos no se lee; más se cae.
- Las escenas se solapan entre 0,2 y 0,5 s: la que sale empieza a irse cuando la que entra ya asoma. Nunca hay un cuadro vacío ni un corte seco.
- Siempre hay algo moviéndose, aunque sea poco: un giro lento del dibujo, un zoom del 1 % por segundo, una deriva de la cámara. Lo que se detiene del todo parece un fallo.
- Deja que cada frase repose al menos 1,2 s completa en pantalla antes de salir.
- El último plano (logotipo y dirección) se sostiene 2 s o más.

## Curvas

| Para qué | Curva | Duración |
|---|---|---|
| Algo que llega (texto, teléfono, tarjeta) | `outExpo` | 0,8 a 1,2 s |
| Algo que se va | `inCubic` | 0,35 a 0,5 s |
| Movimiento de cámara, barrido, cortinilla | `inOut` | 0,6 a 1,1 s |
| Aparición suave de un párrafo | `outCubic` con 34–40 px de subida | 0,7 a 0,9 s |
| Un icono o botón que "salta" | `spring` u `outBack` | 0,8 a 1,1 s |

Las entradas son largas y las salidas cortas. No uses movimiento lineal salvo para giros y derivas continuas.

## Texto

- Los titulares entran palabra por palabra subiendo desde una máscara: 0,075 a 0,09 s entre palabras, 0,9 s cada una (`Kit.words`). Salen hacia arriba, todas casi a la vez.
- Los párrafos entran enteros, con fundido y una subida corta. No se animan por palabras.
- Una frase que "dice" la marca se teclea (`Kit.typed`), a unas 30 letras por segundo, con el cursor del color de acento.
- Los pesos, el interlineado y el tracking son los de la web. Si la web usa titulares finos, el video también.
- En vertical: titulares de 120 a 140 rem, párrafos de 38 a 42 rem, letra pequeña de 24 a 32 rem. Por debajo de 24 rem no se lee en el móvil.
- Vigila las huérfanas: si un titular deja una palabra sola en la última línea, cambia el ancho o el tamaño.
- Un detalle con intención vale más que diez efectos: una sola palabra que cambia de peso o de color cuando la frase lo pide.

## Cámara sobre capturas y producto

- La pantalla entra desde abajo con una inclinación que se endereza (`rotateX` de 24° a 0°).
- Después la cámara se acerca a un detalle y cruza a un segundo detalle: dos puntos de interés por pantalla, no más. El zoom no pasa de 1,3 a 1,35 para que la captura no se vea blanda.
- Elige los puntos mirando la captura: la cifra principal, el gráfico, la fila que explica la función.
- La pantalla se corta por abajo con un degradado hacia el fondo, en lugar de mostrarse entera y pequeña.
- Para varias pantallas a la vez, un carrusel en perspectiva con las vecinas atenuadas y giradas.

## Transiciones

- Un empuje de cámara (las estrellas se estiran, el objeto se agranda y pasa de largo).
- Una tarjeta de color contrario que sube y lo cubre todo.
- El elemento principal de una escena se convierte en el de la siguiente (el logotipo se abre y de su centro sale el planeta).
- Elige una o dos y repítelas; un video con cinco transiciones distintas parece una demostración de efectos.

## Composición

- **Zonas seguras en vertical (1080×1920):** lo importante entre 84 y 996 de ancho y entre 150 y 1560 de alto. Abajo y a la derecha van los botones y el texto de la app.
- Margen lateral de 84 rem en vertical, 120 rem en horizontal. Todo el texto comparte ese margen.
- Un solo color de acento, y poco: un punto final, un cursor, un número.
- La marca pequeña arriba a la izquierda durante todo el video; grande solo al principio o al final.
- Si el cierre deja media pantalla vacía, sube el bloque o pon ahí el dibujo en pequeño.

## Tono

El movimiento sigue a la marca. Una marca serena pide movimiento continuo y lento, sin sacudidas, parpadeos ni cortes rápidos, aunque el encargo diga "mucho movimiento": se consigue con más cosas moviéndose con suavidad, no con más brusquedad. Una marca enérgica admite rebotes, cortes y escalas grandes.

## Texto y verdad

- Usa las frases de la web tal cual. Si recortas una, que siga siendo cierta.
- No inventes cifras, premios, testimonios ni disponibilidad.
- Lleva al video los avisos que la web pone junto a ese contenido ("las pantallas muestran datos de ejemplo", marcas registradas, "en beta cerrada").
- Si pones una frase tuya, dilo al entregar.
