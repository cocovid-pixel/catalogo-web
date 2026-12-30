# Diseño de Anonymous

El catálogo pone las portadas en primer plano. El cliente debe poder elegir un juego, entender cuánto espacio ocupa y comprobar cuánto pagará antes de abrir WhatsApp.

## Identidad y componentes

| Elemento | Criterio |
| --- | --- |
| Marca | Máscara y nombre de la tienda en blanco, con Bebas Neue. Usar el logo configurado en Sveltia. |
| Texto | Inter Variable para navegación, descripciones, formularios y cifras. Usar español y etiquetas breves. |
| Fondo | `#0b0b0e` para la página, `#18181e` para los diálogos y `#1c1c22` para campos. |
| Acciones | Rojo `#df0a1b` para añadir al carrito y `#ee1425` para acentos. Reservar el verde para WhatsApp. |
| Información | Blanco para títulos, gris `#bebec8` para texto secundario y dorado `#ffce58` para la estrella de valoración. |
| Iconos | Lucide mediante `astro-icon`. Botones de solo icono con nombre accesible y foco visible. |
| Estilos | Tailwind CSS, daisyUI y las variables de `src/styles/catalogo.css`. Reutilizar los controles existentes. |

## Recorrido

**Inicio.** La imagen panorámica debe mantener visible al protagonista y dejar contraste suficiente detrás del texto. En móvil, colocar la imagen sobre el título. Mostrar la plataforma, el género, el espacio, el precio y dos acciones principales. Limitar la sinopsis de portada a cuatro líneas y dejar el texto completo en la ficha.

**Filas y catálogo.** Las filas admiten desplazamiento táctil y controles de avance. La cuadrícula muestra título, precio y peso. La estrella indica una nota sobre 100 cuando existe. Usar la nota de usuarios y, en su ausencia, la media combinada. En la ficha, identificar cada valoración por su procedencia. Un cero es una nota válida.

**Filtros.** Mantener visibles consola, categoría, precio en CUP y peso en GB. Permitir límites abiertos, coma o punto decimal para GB y orden ascendente o descendente. Mostrar el recuento al cambiar un criterio y explicar los intervalos inválidos junto a los controles. Limpiar filtros devuelve todos los juegos de la vista actual.

**Ficha.** Dar prioridad a la descripción de la tienda. Si existe otra descripción de IGDB, ofrecerla en un bloque desplegable. Evitar datos ficticios y campos sin valor. El cliente puede añadir el juego o guardarlo en Mi lista.

**Carrito.** Mantener la selección entre recargas. Mostrar cada título una vez, su plataforma, peso e importe. Dar visibilidad al número de juegos, el espacio y el total en CUP. Si faltan precios, mostrar el subtotal conocido y una advertencia. Ofrecer copiar el pedido y abrir WhatsApp para que el cliente confirme el envío.

## Adaptación y accesibilidad

- La cuadrícula pasa de seis columnas a cinco, cuatro, tres y dos en los puntos de corte de 1100, 850, 710 y 510 px. Solo las filas de portadas deben desplazarse horizontalmente.
- Hasta 850 px, colocar el buscador en una línea y los cuatro grupos de filtros en dos columnas. En pantallas estrechas, comprobar que los importes y los controles no se corten.
- Usar campos nativos con etiquetas, agrupar rangos con `fieldset` y anunciar recuentos con `role="status"`. Mantener los errores asociados al campo afectado.
- Probar con teclado, Escape, pantalla táctil y movimiento reducido. El foco debe distinguirse con claridad. Los estados de selección necesitan un indicador además del color.
- Revisar al menos 320, 390, 768 y 1440 px con un título largo, una descripción extensa, importes pendientes, cero resultados y un carrito con varios juegos.
