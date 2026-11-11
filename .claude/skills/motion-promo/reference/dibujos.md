# Dibujos en relieve

Un dibujo en relieve es un conjunto de sólidos cuyas caras tienen el color del fondo. Solo se ven sus aristas, en línea fina, y cada sólido tapa lo que tiene detrás. No hay sombras ni rellenos. El resultado parece un plano técnico con volumen, y se anima levantando las piezas una tras otra mientras el conjunto gira despacio.

El motor está en `templates/relief.js`.

Es un recurso opcional. Nació para una marca que ya dibujaba así en su web; úsalo cuando encaje con la identidad del producto o cuando el brief lo pida, y no lo pongas por costumbre. Si la marca tiene otro recurso gráfico, ese va primero.

## Elegir el dibujo

El dibujo representa la idea del video, no la decora. Parte de lo que muestra la pantalla o de la metáfora de la frase:

| Idea | Dibujo | Nombre |
|---|---|---|
| Avanzar, ir un paso por delante | Escalera curva | `stair` |
| Fechas, calendario, eventos | Un mes de días, algunos levantados | `month` |
| Repartir, presupuesto, partes | Una barra cortada en cuatro | `split` |
| Una meta, un plan, un lanzamiento | Escalones hasta una bandera | `steps` |
| Meses, un gráfico, crecimiento | Doce columnas | `bars` |
| Construir, capas, algo que toma forma | Torre de losas que gira | `tower` |
| Comunidad, un grupo, un ciclo | Círculo de piedras | `circle` |

Si el brief pide un dibujo que no está, créalo. Si la marca ya tiene un dibujo propio en su web, reprodúcelo primero y deriva los demás de él.

## Usarlo

```js
var drawing = Relief.make("stair");
Relief.draw(ctx, drawing, t, {
  cx: W * .5, cy: 640 * u,      // centro, en píxeles del canvas
  size: 880 * u,                // ancho aproximado
  build: Kit.seg(t, .05, 1.7),  // 0..1: las piezas suben una tras otra
  alpha: 1,
  face: "#000",                 // el color del fondo sobre el que está
  top: "#9A9AA0", side: "#76767C", // líneas: las caras de arriba algo más claras
  line: 2 * u                   // grosor; 2 a 1080 de ancho
});
```

- Sobre fondo claro se invierte: `face: "#fff"`, `top: "#8A8A90"`, `side: "#B2B2B8"`.
- En `film.html` los colores de las líneas son variables de `:root` (`--line-top`, `--line-side` y las dos de la tarjeta). Los grises salen de la web de la marca (los tonos de texto secundario suelen servir). Las líneas nunca son blanco puro ni del color de acento.
- En vertical, el dibujo de apertura ocupa unos 880 rem de ancho en el tercio superior, con el titular debajo. En el cierre vuelve en pequeño (unos 620 rem) abajo.
- Limpia el canvas en cada cuadro antes de dibujar.
- El dibujo gira siempre un poco (`turn`); no lo pares.

## Contar el problema con el dibujo

`chaos` saca las piezas de su sitio: con 1 están desparramadas, giradas y hundidas, y tiemblan; con 0 están en orden. Animado de 1 a 0 justo cuando entra el producto, el dibujo cuenta la historia entera: el desorden es el problema y el orden es la solución.

```js
var order = Kit.ease.over(Kit.seg(t, fix - .05, fix + .5));   // fix: el segundo en que llega el producto
Relief.draw(ctx, drawing, t, { /* … */ chaos: 1 - order });
```

Así lo hace `templates/film.html`: el dibujo sube desordenado durante la atención y el problema, se ordena al llegar el producto, y vuelve ya ordenado en el cierre. Con mucho desorden las piezas se pisan unas a otras; es parte del efecto.

## Crear un dibujo nuevo

Añade una función a `SHAPES` en `relief.js`, o pasa la tuya a `Relief.make`:

```js
bridge: function () {
  var a = [];
  for (var i = 0; i < 5; i++) a.push(Relief.box(i * .7, i * .7 + .14, 0, .5, 0, .6, i / 5));   // pilares
  for (var j = 0; j < 5; j++) a.push(Relief.box(j * .7 - .28, j * .7 + .42, 0, .5, .6, .7, .6 + j / 10)); // tablero, un tramo sobre cada pilar
  return { parts: a, yaw: -.5, zoom: 1 };
}
```

- `Relief.box(x0, x1, z0, z1, y0, y1, orden)` es una caja: de `x0` a `x1` de ancho, de `z0` a `z1` de fondo, de `y0` a `y1` de alto.
- `Relief.prism(puntos, y0, y1, orden)` levanta cualquier contorno plano (`[[x, z], …]`): cuñas, triángulos, polígonos. `Relief.ngon(lados, radio, giro, cx, cz)` da un contorno regular; con 24 lados hace de cilindro.
- `orden` va de 0 a 1 y dice cuándo sube la pieza. Ordénalas en el sentido en que se lee la idea: de abajo arriba, de izquierda a derecha, del primero al último.
- Las unidades son libres: el dibujo se centra y se ajusta solo. `zoom` corrige el tamaño cuando un dibujo alto o alargado queda grande o pequeño.
- `yaw` es el ángulo desde el que se ve. Abre el film con `?yaw=0.8` en la dirección y prueba valores hasta que el dibujo se lea de un vistazo; luego fíjalo. Saca una hoja con seis u ocho ángulos si no lo ves claro.

### Lo que hace que un dibujo funcione

- **Pocas piezas y repetición.** Entre 4 y 35 sólidos del mismo tipo, variando una sola cosa (la altura, el giro, la posición). Así se lee como un objeto y no como un amasijo de líneas.
- **Se entiende en un segundo.** Si hay que explicarlo, es el dibujo equivocado.
- **Sin sólidos que se atraviesen.** Las piezas se pintan de lejos a cerca; dos que se cruzan se ven mal. Apilar y poner al lado sí funciona.
- **Nada largo apoyado sobre varias piezas.** Una pieza larga que cubre a varias (el tablero de un puente sobre sus pilares, una viga, un techo) se pinta en mal orden y una pieza de debajo acaba tapándola. Córtala en tramos, uno por cada pieza que tiene debajo, como el tablero del ejemplo.
- **Piezas flotantes para lo ligero** (peldaños con `y0` mayor que cero), macizas desde el suelo para lo que pesa.
- **Compruébalo completo y a medio levantar**, y sobre los dos fondos si aparece en ambos.

## Otros tipos de dibujo

Si el brief pide otro recurso, constrúyelo con el mismo principio (todo calculado a partir de `t`, sobre un canvas, con los colores de la marca) y guárdalo como un archivo propio junto a `relief.js`. En `examples/starnida-film.html` hay tres hechos así: un planeta de líneas con cráteres que giran, un campo de estrellas en perspectiva con empujes de cámara y un horizonte con una órbita que se traza. Para azar repetible usa un generador con semilla, como el `rnd` de ese archivo.
