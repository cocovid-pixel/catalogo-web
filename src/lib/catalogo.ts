import settings from '../../contenido/tienda.json'
import { existsSync } from 'node:fs'
import { precio } from './precio'
import { gameSchema, storeSchema, validate } from './schema'
const base = import.meta.env.BASE_URL.replace(/\/$/, '')
const asset = (path: string) => base + path
const rawStore = validate(storeSchema, settings, 'contenido/tienda.json')
export const store = { ...rawStore, logo: asset(rawStore.logo) }
const files = import.meta.glob('../../contenido/juegos/*.json', { eager: true, import: 'default' })
function checkImage(image: string | undefined, path: string) {
  if (image && !existsSync('public' + image)) throw new Error(path + ' — Falta la imagen ' + image)
}
checkImage(rawStore.logo, 'contenido/tienda.json')
export const games = Object.entries(files)
  .map(([path, raw]) => {
    const game = validate(gameSchema, raw, path)
    for (const src of [game.cover, game.banner, game.wordmark]) checkImage(src, path)
    return {
      ...game,
      cover: asset(game.cover),
      banner: game.banner && asset(game.banner),
      wordmark: game.wordmark && asset(game.wordmark),
      id: path.split('/').pop()!.slice(0, -5),
      cost: precio(game, rawStore.rates),
    }
  })
  .filter((g) => !g.hidden)
export const featured = games
  .filter((g) => g.feature && g.banner)
  .sort((a, b) => a.feature! - b.feature!)
