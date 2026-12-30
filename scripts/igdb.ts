import { fromIgdb, needsIgdb, remoteGame } from './igdb-data'
import { z } from 'zod'
import { gameSchema, validate } from '../src/lib/schema'
import { readdir } from 'node:fs/promises'

const config = z
  .object({ IGDB_CLIENT_ID: z.string().trim().min(1), IGDB_CLIENT_SECRET: z.string().trim().min(1) })
  .safeParse(process.env)
if (!config.success) {
  console.error('Completa IGDB_CLIENT_ID e IGDB_CLIENT_SECRET en .env.local antes de sincronizar.')
  process.exit(1)
}
const tokenSchema = z.object({ access_token: z.string().min(1) })
const responseSchema = z.array(z.object({ name: z.string(), result: z.array(remoteGame) }))
const { IGDB_CLIENT_ID: client_id, IGDB_CLIENT_SECRET: client_secret } = config.data
const auth = await fetch('https://id.twitch.tv/oauth2/token', {
  method: 'POST',
  body: new URLSearchParams({ client_id, client_secret, grant_type: 'client_credentials' }),
})
if (!auth.ok) throw new Error('Error de Twitch (' + auth.status + '). Revisa tus credenciales.')
const token = tokenSchema.parse(await auth.json()).access_token
const ids = { PS5: 167, PS4: 48, PS3: 9, PC: 6, Switch: 130, 'Xbox 360': 12 }
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]/g, '')
const fields =
  'name,url,summary,storyline,first_release_date,rating,total_rating,game_modes.name,involved_companies.developer,involved_companies.publisher,involved_companies.company.name'
const pending: string[] = []
let updated = 0
const files = (await readdir('contenido/juegos')).filter((file) => file.endsWith('.json')).sort()
for (let start = 0; start < files.length; start += 10) {
  const jobs = await Promise.all(
    files.slice(start, start + 10).map(async (file, i) => {
      const path = 'contenido/juegos/' + file
      const game = validate(gameSchema, await Bun.file(path).json(), path)
      if (game.platform === 'Por confirmar' || !needsIgdb(game)) return
      const search = game.igdb
        ? 'where id = ' + game.igdb + ';'
        : 'search ' + JSON.stringify(game.title) + '; where platforms = (' + ids[game.platform] + ');'
      return {
        path,
        game,
        query: 'query games "g' + i + '" { fields ' + fields + '; ' + search + ' limit 8; };',
      }
    }),
  )
  const body = jobs.flatMap((j) => (j ? [j.query] : [])).join('\n')
  if (!body) continue
  const response = await fetch('https://api.igdb.com/v4/multiquery', {
    method: 'POST',
    body,
    headers: {
      'Client-ID': client_id,
      Authorization: 'Bearer ' + token,
      'Content-Type': 'text/plain',
      Accept: 'application/json',
    },
  })
  if (!response.ok)
    throw new Error(
      'IGDB respondió ' + response.status + '. Reintenta para continuar con los pendientes.',
    )
  const rows = responseSchema.parse(await response.json())
  for (const [i, job] of jobs.entries()) {
    if (!job) continue
    const { game, path } = job
    const choices = rows
      .find((r) => r.name === 'g' + i)
      ?.result.filter((g) =>
        game.igdb ? game.igdb === g.id : normalize(game.title) === normalize(g.name),
      )
    if (choices?.length !== 1) {
      pending.push(path + ' — ' + game.title)
      continue
    }
    const found = choices[0]
    const enriched = fromIgdb(game, found, path)
    await Bun.write(path, JSON.stringify(enriched, null, 2) + '\n')
    updated++
  }
  await Bun.sleep(350)
}
await Bun.write('igdb-pendientes.txt', pending.join('\n'))
console.log(updated + ' fichas enriquecidas. ' + pending.length + ' coincidencias pendientes.')
