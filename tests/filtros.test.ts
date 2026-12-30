import { test, expect } from 'bun:test'
import { filtersSchema, matchesFilters, compareGames } from '../src/lib/filtros'
import type { Product } from '../src/lib/schema'

const defaults = { query: '', system: '', category: '', costmin: '', costmax: '', gbmin: '', gbmax: '' }
const game: Product = {
  id: 'ps5-1',
  title: 'Acción',
  genre: 'RPG',
  platform: 'PS5',
  gb: 50.5,
  cost: 1500,
  cover: '/a.jpg',
}
const match = (params: Partial<typeof defaults>) =>
  matchesFilters(filtersSchema.parse({ ...defaults, ...params }))

test('combina título, consola, categoría y límites inclusivos', () => {
  const accepts = match({
    system: 'PS5',
    category: 'RPG',
    query: 'accion',
    costmin: '1500',
    costmax: '1500',
    gbmin: '50,5',
    gbmax: '50.5',
  })
  expect(accepts(game)).toBe(true)
  expect(accepts({ ...game, platform: 'PC' })).toBe(false)
  expect(accepts({ ...game, genre: 'Acción' })).toBe(false)
  expect(accepts({ ...game, cost: 1499 })).toBe(false)
  expect(accepts({ ...game, gb: 50.501 })).toBe(false)
})
test('límites abiertos, peso en MB y datos pendientes', () => {
  expect(match({ gbmax: '0.942' })({ ...game, gb: 0.942 })).toBe(true)
  expect(match({ gbmin: '0' })({ ...game, gb: undefined })).toBe(false)
  expect(match({ costmax: '0' })({ ...game, cost: 0 })).toBe(true)
  expect(match({ costmin: '0' })({ ...game, cost: null })).toBe(false)
  expect(match({})({ ...game, gb: undefined, cost: null })).toBe(true)
})
test('rechaza formatos incorrectos e intervalos invertidos', () => {
  for (const changes of [
    { gbmin: '-1' },
    { costmax: '3.5' },
    { gbmax: '3.6.1' },
    { costmin: '10', costmax: '9' },
    { gbmin: '1', gbmax: '0.9' },
  ])
    expect(filtersSchema.safeParse({ ...defaults, ...changes }).success).toBe(false)
})
test('ordena en ambos sentidos y deja pendientes al final', () => {
  const low = { ...game, gb: 1, cost: 1000 }
  const missing = { ...game, gb: undefined, cost: null }
  for (const field of ['gb', 'cost']) {
    expect([missing, game, low].sort(compareGames(field))).toEqual([low, game, missing])
    expect([missing, low, game].sort(compareGames('-' + field))).toEqual([game, low, missing])
  }
})
