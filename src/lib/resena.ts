import type { Game } from './schema'

export function reviewFor(game: Game) {
  return {
    description: game.description || game.summary || '',
    score: game.rating ?? game.totalRating,
    label: game.rating != null ? 'Usuarios de IGDB' : 'Media de usuarios y crítica',
  }
}
