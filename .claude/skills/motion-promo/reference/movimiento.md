# Movimiento y composición

Las reglas de movimiento de la casa, qué significa cada una, y cómo cumplirlas con `kit.js`.

## 1. Lo importante se queda 1,5 segundos

Todo lo que el espectador tiene que leer o entender (un titular, una línea, un detalle de la pantalla, el resultado de un toque, la dirección web) permanece al menos 1,5 s **quieto y completo**. La entrada y la salida no cuentan.

- Un texto largo necesita más: 0,3 s por palabra. Cinco palabras, 1,5 s; ocho, 2,4 s.
- Una frase tecleada se va leyendo mientras aparece: le bastan 1,5 s desde que está completa.
- El último plano (logotipo y dirección), 1,7 s o más.
- `K.words`, `K.block` y `K.typed` registran sus tiempos cuando les das un nombre, y `render.js` lista los que no llegan. Para algo animado a mano, `K.check("nombre", quietoDesde, saleEn, palabras)`.
- Si no llega, hay tres salidas: menos palabras, un elemento menos, o un video más largo. Bajar el umbral no es una de ellas.

## 2. Nada se mueve en línea recta ni a velocidad constante

| Qué | Cómo | Duración | En `kit.js` |
|---|---|---|---|
| Un elemento que llega | Rápido, pasa un poco de su sitio y vuelve | **0,5 s** | `K.enter(t, t0)` |
| Un elemento que se va | Acelera al irse; más rápido de lo que entró | **0,3 s** | `K.exit(t, t1)` |
| Un fundido | Suave, sin rebote (un rebote de opacidad no significa nada) | 0,3 s | `K.ease.soft` |
| La cámara o una cortinilla a pantalla completa | Arranca y frena suave | 0,6 a 0,9 s | `K.ease.inOut` |
| Un icono o un botón que salta | Muelle | 0,8 s | `K.ease.spring` |

- **El rebote es ligero**: un 4 % por defecto. Se ajusta con `overshoot` en `FILM` (0 ninguno, 1 ligero, 1,7 vivo, un 10 %). Una marca serena, 0 a 1; una enérgica, hasta 1,7.
- **Los 0,5 s son para elementos**: textos, tarjetas, botones, la pantalla que entra. Un movimiento de cámara o una cortinilla que cubre todo el cuadro en 0,5 s se siente como un golpe; ahí, 0,6 a 0,9 s.
- **Varias palabras o varias piezas entran escalonadas**: 0,05 s entre palabras de un titular, 0,1 s entre bloques. Cada una tarda sus 0,5 s.
- **La excepción a "nada lineal" es la deriva de reposo** (regla 4) y los giros lentos continuos: van a velocidad constante porque nunca llegan a ningún sitio. Ningún elemento va de A a B a velocidad constante.
- **Las trayectorias también se curvan.** Lo que cruza la pantalla describe un arco, no una diagonal.

## 3. Clics, toques y puntero

- **Lo pulsado se hunde**: baja un 5 % de escala en 0,09 s y vuelve en 0,33 s con un rebote pequeño. `K.press(t, t0)` da cuánto está hundido en cada instante; el puntero se encoge un 18 % a la vez.
- **El puntero nunca va recto**: `K.point` lo lleva por un arco entre parada y parada, frenando al llegar, y le deja un temblor mínimo mientras espera.
- **Aparece un instante antes de moverse y se va después de pulsar.** No está en pantalla sin motivo.
- **Dedo o flecha** según el producto (`formatos.md`).
- **Tras la pulsación pasa algo**, 0,1 s después, y el resultado se queda sus 1,5 s.

## 4. Regla de oro: nada se detiene por completo

Un elemento que ya llegó no se queda clavado: conserva una deriva que no termina hasta que sale.

- `K.alive(t, semilla, cantidad)` devuelve esa deriva: dos ondas lentas desacompasadas más un cambio de escala de un 0,4 %. `K.words`, `K.block` y `K.typed` ya la llevan.
- **Cantidad**: 1,5 px para texto que hay que leer; 3 px para bloques e imágenes; la pantalla del producto lleva además un zoom continuo de un 0,5 % por segundo.
- **Semilla distinta en cada elemento**, para que no se muevan todos a la vez como un bloque.
- La deriva tiene que notarse como vida, no como movimiento. Si alguien dice "el texto se mueve", es demasiada.
- Los fondos también: un giro lento del dibujo, un avance de la cámara, un degradado que respira.
- Revisa el texto en el video final: una deriva muy lenta sobre letra pequeña puede vibrar. Si pasa, sube un poco la velocidad o quita el desplazamiento y deja solo la escala.

## 5. 60 fotogramas por segundo

`render.js` exporta a 60 fps. Como el film se calcula a partir de `t`, no hay nada que adaptar. Los detalles y las plataformas que bajan a 30 están en `formatos.md`.

## Ritmo

- Los golpes se solapan 0,15 s: el que sale empieza a irse cuando el que entra ya asoma. No hay cuadros vacíos ni cortes secos.
- Dentro de un golpe, las cosas llegan en orden de importancia: nombre, línea, imagen, detalle.
- Una o dos transiciones en todo el video, repetidas. Cinco distintas parecen una demostración de efectos.

## Cámara sobre capturas y producto

- La pantalla entra desde abajo en 0,6 s, inclinada, y se endereza (`rotateX` de 24° a 0°).
- La cámara se acerca a un detalle; si la pantalla dura 7,5 s o más, cruza a un segundo. Nunca más de dos por pantalla.
- El zoom no pasa de 1,3–1,35 sobre una captura normal, para que no se vea blanda. Con capturas al doble de resolución puede llegar a 1,8.
- Elige los detalles mirando la captura: la cifra principal, el gráfico, la fila que demuestra la frase.
- La pantalla se corta por abajo con un degradado hacia el fondo, en lugar de mostrarse entera y pequeña.

## Texto

- Los titulares entran palabra por palabra desde una máscara y salen hacia arriba casi a la vez.
- Los párrafos entran enteros, con fundido y una subida corta.
- Pesos, interlineado y tracking, los de la marca.
- En vertical: titulares de 110 a 140 rem, párrafos de 36 a 42 rem, letra pequeña de 24 a 32 rem. Menos de 24 rem no se lee en un móvil.
- Vigila las huérfanas: si un titular deja una palabra sola en la última línea, cambia el ancho o el tamaño.
- Un detalle con intención vale más que diez efectos: una palabra que cambia de peso o de color cuando la frase lo pide.

## Composición

- Todo el texto comparte el mismo margen lateral: 84 rem en vertical, 120 rem en horizontal.
- Un solo color de acento, y poco: un punto final, un cursor, un número.
- La marca pequeña en una esquina durante el video; grande solo en el cierre.
- Si el cierre deja media pantalla vacía, sube el bloque o pon ahí el recurso gráfico en pequeño.
- Zonas seguras por plataforma, en `formatos.md`.

## Tono

Las reglas son las mismas para todas las marcas; lo que cambia es la intensidad. Una marca serena: rebote de 0 a 1, deriva mínima, una sola transición, colores quietos. Una marca enérgica: rebote de hasta 1,7, escalas grandes, muelles en iconos y botones. "Mucho movimiento" se consigue con más cosas moviéndose bien, no con más brusquedad.
