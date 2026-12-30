import { test, expect } from 'bun:test'
import { storeSchema, gameSchema, selectionSchema } from '../src/lib/schema'
import { precio } from '../src/lib/precio'
import settings from '../contenido/tienda.json'
const { rates } = storeSchema.parse(settings)
test('PS5 por bloques de 50 GB por juego', () => {
  expect(
    [0.5, 50, 50.001, 100, 100.01, 253].map((gb) => precio({ platform: 'PS5', gb }, rates)),
  ).toEqual([1000, 1000, 1500, 1500, 2000, 3500])
})
test('tarifas fijas y pendientes', () => {
  expect(precio({ platform: 'PS3' }, rates)).toBe(800)
  expect(precio({ platform: 'Xbox 360', gb: 200 }, rates)).toBe(800)
  expect(precio({ platform: 'PS5' }, rates)).toBeNull()
  expect(precio({ platform: 'PC', gb: 100 }, rates)).toBeNull()
  expect(
    precio({ platform: 'PS4', gb: 40.1 }, [{ group: 'PS4', base: 600, step: 20, extra: 100 }]),
  ).toBe(800)
  expect(precio({ platform: 'Switch', gb: 45, price: 950 }, rates)).toBe(950)
  expect(precio({ platform: 'PS5', gb: 60, review: true }, rates)).toBeNull()
})
test('rechaza datos inválidos', () => {
  const valid = { title: 'Juego', platform: 'PS5', genre: 'Acción', cover: '/portadas/juego.jpg' }
  for (const change of [
    { gb: -1 },
    { title: ' ' },
    { platform: 'no' },
    { cover: '/../secreto.png' },
    { feature: 1 },
    { price: -50 },
  ]) {
    expect(gameSchema.safeParse({ ...valid, ...change }).success).toBe(false)
  }
  expect(storeSchema.safeParse({ ...settings, phone: 'abc' }).success).toBe(false)
  expect(storeSchema.safeParse({ ...settings, rates: [...rates, rates[0]] }).success).toBe(false)
  expect(selectionSchema.safeParse([2]).success).toBe(false)
})

test('Sveltia conserva el cálculo cuando se guardan campos opcionales vacíos', () => {
  const game = gameSchema.parse({
    title: 'Ficha',
    platform: 'PS5',
    genre: 'Acción',
    cover: '/portadas/juego.jpg',
    gb: 253,
    price: null,
    summary: '',
    igdb: null,
    year: null,
  })
  expect(precio(game, rates)).toBe(3500)
  expect(game.price).toBeUndefined()
  expect(gameSchema.safeParse({ ...game, cover: '' }).success).toBe(false)
})
