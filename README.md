# Anonymous · Catálogo digital

## Arranque local

En este equipo, abre PowerShell en la carpeta del proyecto y ejecuta `.\.tools\bun.exe run dev`. Con Bun en el PATH también sirven `bun install --frozen-lockfile` y `bun run dev`. Usa Node 24 y Bun 1.5.

- [Catálogo](http://127.0.0.1:4321/)
- [Sveltia CMS](http://127.0.0.1:4321/admin/)

En Chrome o Edge, elige **Trabajar con un repositorio local**, selecciona la carpeta **catalogo-web** completa y concede permiso de edición. Los cambios se guardan en archivos locales. Vuelve al catálogo para verlos. El editor se sirve como HTML estático para evitar que una recarga interrumpa el guardado.

## Editar el catálogo

- **Juegos** permite crear, ocultar, corregir o eliminar fichas. Cada archivo de `contenido/juegos/` guarda una ficha. Usa GB decimales, por ejemplo 942 MB equivalen a 0.942 GB.
- **Portada principal** requiere orden e imagen panorámica. El logotipo horizontal es opcional. El orden en Recomendados controla la primera fila.
- **Configuración → Tienda y tarifas** controla la marca, el número y las tarifas en CUP. Escribe el número de WhatsApp con código de país y sin espacios. Mientras esté vacío, se elige el destinatario en WhatsApp. El cliente revisa el texto y confirma el envío.
- Para fijar un precio individual usa **Precio manual**. Si activas **Precio o plataforma por confirmar**, el precio queda pendiente y el carrito solo suma los importes conocidos.
- Cada juego de PS5 cuesta 1000 CUP hasta 50 GB inclusive, 1500 CUP hasta 100 GB, y así sucesivamente. PS3 y Xbox 360 cuestan 800 CUP por juego. Falta definir la base de PC, Switch y PS4. El aumento configurado es de 100 CUP por cada bloque adicional de 20 GB.

## Buscar juegos

En **Catálogo** puedes combinar búsqueda por título, consola y categoría con precio en CUP y peso en GB. Ambos límites son inclusivos y se pueden dejar en blanco. Para encontrar juegos de hasta 500 MB escribe 0,5 en el peso máximo. Si aplicas un límite, se excluyen las fichas que no tengan ese dato. **Limpiar filtros** restaura la vista actual.

## Datos y revisión

Se conservaron 818 fichas a partir de 842 celdas con imagen. Se agrupó la primera coincidencia por título normalizado y se anotaron las 24 alternativas en [revision.json](revision.json), junto con las unidades dudosas. Los números de posición corresponden al orden del Word, de izquierda a derecha. Se interpretaron como GB los tamaños sin unidad. Cuatro fichas carecen de tamaño y otras doce requieren confirmar plataforma. La plataforma y el tamaño provienen del catálogo y se deben revisar antes de ofrecerlos.

Los datos complementarios de estudio, distribuidora y año de PS5 proceden de coincidencias por título con la [lista de juegos de PS5 de Wikipedia](https://en.wikipedia.org/wiki/List_of_PlayStation_5_games). Los fondos y las fichas destacadas se basan en las páginas de PlayStation de [Spider-Man 2](https://www.playstation.com/es-es/games/marvels-spider-man-2/), [God of War Ragnarök](https://www.playstation.com/es-es/games/god-of-war-ragnarok/), [Ghost of Yōtei](https://www.playstation.com/es-es/games/ghost-of-yotei/) y [Ghost of Tsushima](https://www.playstation.com/es-es/games/ghost-of-tsushima/). Las portadas individuales y el logo proceden de los archivos aportados.

## IGDB

Guarda `IGDB_CLIENT_ID` e `IGDB_CLIENT_SECRET` en `.env.local`, cada uno en una línea con su valor después de `=`. El archivo está excluido de Git. Ejecuta `bun run igdb` desde el proyecto. La [API de IGDB](https://api-docs.igdb.com/) requiere credenciales de Twitch.

La sincronización modifica los JSON locales. Busca coincidencias únicas por título normalizado y plataforma, respeta campos manuales y omite fichas ocultas o con plataforma pendiente. Vuelve a consultar las enlazadas si les falta la descripción de IGDB o la nota de usuarios. Guarda estudio, distribuidora, modos, año original y enlace cuando estén disponibles.

La descripción se importa de `summary` o, si falta, de `storyline` y conserva su idioma original. Si ya hay descripción manual, aparece primero y la de IGDB se abre desde el desplegable de la ficha. La nota de usuarios procede de `rating` y la media de usuarios y crítica de `total_rating`. Ambas se redondean a enteros sobre 100. La estrella de cada tarjeta da prioridad a la nota de usuarios.

Revisa `igdb-pendientes.txt` para los casos ambiguos. Para resolver uno, escribe el ID de IGDB en la ficha, deja vacío el enlace IGDB y vuelve a sincronizar.

## Comprobaciones y publicación

Ejecuta `bun run test`, `bun run check` y `bun run build`. Zod verifica los archivos, la configuración, los datos del cliente y las respuestas de la API. La revisión también comprueba la existencia de las imágenes. La salida estática queda en `dist/`.

Para usar GitHub más adelante, reemplaza `tu-usuario/catalogo-web` en [config.yml](public/admin/config.yml) por el repositorio real, conecta la rama principal y configura el [acceso de Sveltia](https://sveltiacms.app/docs/backends/github). La publicación debe reconstruir el sitio después de cada cambio. No subas las credenciales a GitHub.
