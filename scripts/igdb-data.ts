import { z } from 'zod'
import { gameSchema, validate, type Game } from '../src/lib/schema'

export const remoteGame = z.object({
  id: z.int().positive(),
  name: z.string(),
  url: z.url(),
  summary: z.string().trim().optional(),
  storyline: z.string().trim().optional(),
  rating: z.number().min(0).max(100).optional(),
  first_release_date: z.int().optional(),
  total_rating: z.number().min(0).max(100).optional(),
  game_modes: z.array(z.object({ name: z.string() })).optional(),
  involved_companies: z
    .array(
      z.object({
        developer: z.boolean(),
        publisher: z.boolean(),
        company: z.object({ name: z.string() }),
      }),
    )
    .optional(),
})

export function needsIgdb(game: Game) {
  return !game.hidden && game.platform !== 'Por confirmar' && (!game.igdbUrl || !game.summary || game.rating == null)
}

export function fromIgdb(game: Game, found: z.infer<typeof remoteGame>, path=game.title): Game {
  const companies = (role: 'developer' | 'publisher') =>
    found.involved_companies?.filter(c=>c[role]).map(c=>c.company.name).join(', ') || undefined
  return validate(gameSchema, {
    igdb: found.id,
    igdbUrl: found.url,
    developer: companies('developer'),
    publisher: companies('publisher'),
    year: found.first_release_date ? new Date(found.first_release_date * 1000).getUTCFullYear() : undefined,
    modes: found.game_modes?.map(m=>m.name).join(', ') || undefined,
    rating: found.rating == null ? undefined : Math.round(found.rating),
    totalRating: found.total_rating == null ? undefined : Math.round(found.total_rating),
    summary: found.summary || found.storyline || undefined,
    ...game,
  },path)
}
