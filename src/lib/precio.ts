import type { Game, Rates } from './schema'
export function precio(
  game: Pick<Game, 'platform' | 'review' | 'gb' | 'price'>,
  rates: Rates,
): number | null {
  if (game.review) return null
  if (game.price != null) return game.price
  const rate = rates.find((r) => r.group.split(' / ').includes(game.platform))
  if (rate?.base == null) return null
  if (!rate.extra) return rate.base
  if (!game.gb || !rate.step) return null
  return rate.base + Math.max(0, Math.ceil(game.gb / rate.step) - 1) * rate.extra
}
const cup = new Intl.NumberFormat('es-CU')
export const money = (n: number | null) => (n == null ? 'Por confirmar' : cup.format(n) + ' CUP')
export const size = (n?: number) =>
  !n ? 'Tamaño pendiente' : n < 1 ? Math.round(n * 1000) + ' MB' : Number(n.toFixed(3)) + ' GB'
