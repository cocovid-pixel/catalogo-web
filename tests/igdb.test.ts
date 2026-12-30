import { expect, test } from 'bun:test'
import { fromIgdb, needsIgdb, remoteGame } from '../scripts/igdb-data'
import { reviewFor } from '../src/lib/resena'
import type { Game } from '../src/lib/schema'

const local: Game = { title: 'Demo', platform: 'PS5', genre: 'Acción', cover: '/demo.jpg' }
const remote = { id: 42, name: 'Demo', url: 'https://www.igdb.com/games/demo' }
test('IGDB distingue la valoración de los usuarios y la combinada', () => {
  const game = fromIgdb(local, { ...remote, summary: 'Una aventura.', rating: 86.5, total_rating: 90.1 })
  expect(game.rating).toBe(87)
  expect(game.totalRating).toBe(90)
  expect(reviewFor(game)).toEqual({ description: 'Una aventura.', score: 87, label: 'Usuarios de IGDB' })
  expect(needsIgdb(game)).toBe(false)
})
test('completa enlaces previos y respeta las ediciones manuales, incluido el cero', () => {
  const edited = { ...local, igdb: 42, igdbUrl: remote.url, description: 'Descripción local.', rating: 0 }
  expect(needsIgdb(edited)).toBe(true)
  const g=fromIgdb(edited, { ...remote, summary:'Original', rating:88 })
  expect(reviewFor(g).description).toBe(edited.description)
  expect(g.summary).toBe('Original')
  expect(reviewFor(g).score).toBe(0)
})
test('si faltan los valores principales usa historia y media combinada sin inventar datos', () => {
  const g=fromIgdb(local,{...remote,storyline:'Historia',total_rating:75})
  expect(reviewFor(g)).toEqual({description:'Historia',score:75,label:'Media de usuarios y crítica'})
  expect(reviewFor(fromIgdb(local,remote)).score).toBeUndefined()
  expect(remoteGame.safeParse({...remote,rating:101}).success).toBe(false)
  expect(needsIgdb({...local,hidden:true})).toBe(false)
})
