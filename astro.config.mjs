import icon from 'astro-icon'
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import { cpSync, readFileSync } from 'node:fs'

cpSync('node_modules/@sveltia/cms/dist', 'public/admin/cms', {
  recursive: true,
  filter: (path) => !path.endsWith('.map') && !path.endsWith('.mjs'),
})
export default defineConfig({
  site: process.env.SITE || 'https://cocovid-pixel.github.io',
  base: process.env.BASE_PATH || '/',
  integrations: [icon()],
  vite: {
    plugins: [
      tailwindcss(),
      {
        name: 'sveltia-static-admin',
        // El editor debe permanecer abierto mientras Astro actualiza el catálogo.
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (!/^\/admin(?:\/(?:index\.html)?)?$/.test(req.url?.split('?')[0] ?? '')) return next()
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.end(readFileSync('public/admin/index.html'))
          })
        },
      },
    ],
  },
  devToolbar: { enabled: false },
  server: { port: 4321 },
})
