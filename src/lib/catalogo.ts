import settings from '../../contenido/tienda.json'
import { existsSync } from 'node:fs'
import { precio } from './precio'
import { gameSchema, storeSchema, validate } from './schema'
export const store = validate(storeSchema, settings, 'contenido/tienda.json')
const files = import.meta.glob('../../contenido/juegos/*.json', { eager: true, import: 'default' })
function checkImage(image: string | undefined, path: string) {
  if (image && !existsSync('public' + image)) throw new Error(path + ' — Falta la imagen ' + image)
}
checkImage(store.logo, 'contenido/tienda.json')
export const games = Object.entries(files)
  .map(([path, raw]) => {
    const game = validate(gameSchema, raw, path)
    for (const src of [game.cover, game.banner, game.wordmark]) checkImage(src, path)
    return { ...game, id: path.split('/').pop()!.slice(0, -5), cost: precio(game, store.rates) }
  })
  .filter((g) => !g.hidden)
export const featured = games
  .filter((g) => g.feature && g.banner)
  .sort((a, b) => a.feature! - b.feature!)
