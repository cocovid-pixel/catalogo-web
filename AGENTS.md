# Guía de trabajo para Anonymous

Anonymous es un catálogo de videojuegos en español. Cada cliente prepara una selección local, comprueba su costo en CUP y comparte el pedido por WhatsApp. La tienda edita el contenido con Sveltia CMS.

## Cómo trabajar

1. Reproduce el problema y revisa la parte del proyecto que afecta. Conserva las ediciones del usuario y los datos originales.
2. Para una regla comprobable, añade primero una prueba que demuestre el comportamiento esperado. Implementa el cambio más pequeño que la haga pasar y simplifica después.
3. Revisa el resultado en su contexto. En cambios visuales, consulta [DESIGN.md](DESIGN.md) y comprueba la interfaz en móvil y escritorio.
4. Informa qué cambió, qué comprobaste y qué depende de datos externos. Diferencia las pruebas con respuestas simuladas de las consultas reales.

## Herramientas y rutas

- Usa Bun con `bun.lock`, Astro, TypeScript estricto y Zod. En este equipo se puede sustituir `bun` por `.\.tools\bun.exe` en PowerShell.
- Usa `bun install --frozen-lockfile` al instalar desde el repositorio. Ejecuta `bun run dev` para trabajar localmente.
- La página está en `src/pages/index.astro`. La interacción, los filtros y las tarifas se encuentran en `src/lib/app.ts`, `src/lib/filtros.ts` y `src/lib/precio.ts`.
- `src/lib/schema.ts` valida el contenido. Mantén alineados los campos, los tipos y `public/admin/config.yml`. Comprueba los campos opcionales que Sveltia guarda vacíos o como `null`.
- Conserva el editor estático en `public/admin/index.html`. Los archivos de `public/admin/cms/` se copian desde la dependencia durante el arranque y la compilación.
- Revisa las skills de `.agents/skills/` según la tarea. Usa Astro para plantillas, Modern Web Guidance para APIs de navegador, accesibilidad para navegación y formularios, y SEO para metadatos.

## Datos y reglas de negocio

- Edita los juegos en `contenido/juegos/` y las tarifas en `contenido/tienda.json`. El nombre del archivo identifica la ficha en el carrito y los favoritos. Evita renombrarlo al corregir el título.
- Calcula el precio por juego. Si `review` está activo, el importe queda pendiente. Después tiene prioridad `price`, incluido cero. En los demás casos aplica la tarifa de la plataforma. El primer tramo incluye su límite superior.
- Nunca trates un precio desconocido como gratuito. Si falta algún importe, identifica el subtotal conocido. Si falta un tamaño, señala que el espacio calculado está incompleto.
- Los filtros de precio y peso son inclusivos. Conserva las fichas con datos pendientes mientras el cliente no filtre por el dato ausente.
- Mantén las credenciales en `.env.local` y fuera del HTML, de los registros y de Git. `bun run igdb` consulta servicios externos y escribe fichas locales. Para pruebas de desarrollo usa respuestas simuladas.
- Conserva descripciones, portadas, tarifas y demás datos manuales al enriquecer una ficha. No asignes coincidencias ambiguas. Consulta `revision.json` para incidencias del Word e `igdb-pendientes.txt` tras sincronizar.

## Verificación

Ejecuta `bun run test`, `bun run check` y `bun run build`. Antes de entregar cambios en la compra, comprueba filtros combinados, favoritos, persistencia tras recargar, total, espacio y texto del enlace de WhatsApp sin enviar el mensaje. Para cambios en el editor, prueba guardar y reabrir una copia de una ficha.
