import { z } from 'zod'
import type { Product } from './schema'

function bound(unit: 'CUP' | 'GB') {
  const message =
    unit === 'CUP'
      ? 'Usa precios enteros de 0 CUP en adelante.'
      : 'Escribe el peso en GB con hasta tres decimales.'
  return z
    .string()
    .trim()
    .transform((raw, ctx) => {
      if (!raw) return undefined
      const pattern = unit === 'CUP' ? /^\d+$/ : /^(?:\d+([.,]\d{0,3})?|[.,]\d{1,3})$/
      const n = Number(raw.replace(',', '.'))
      if (!pattern.test(raw) || !Number.isFinite(n) || n > Number.MAX_SAFE_INTEGER) {
        ctx.addIssue({ code: 'custom', message })
        return z.NEVER
      }
      return n
    })
}
const cup = bound('CUP')
const gb = bound('GB')
export const filtersSchema = z
  .object({
    system: z.string(),
    category: z.string(),
    query: z.string(),
    costmin: cup,
    costmax: cup,
    gbmin: gb,
    gbmax: gb,
  })
  .superRefine((data, ctx) => {
    for (const [key, label] of [
      ['cost', 'precio'],
      ['gb', 'peso'],
    ] as const) {
      const min = data[`${key}min`],
        max = data[`${key}max`]
      if (min !== undefined && max !== undefined && min > max)
        ctx.addIssue({
          code: 'custom',
          path: [key + 'max'],
          message: `El ${label} máximo debe ser igual o mayor que el mínimo.`,
        })
    }
  })

function within(value: number | null | undefined, min?: number, max?: number) {
  if (min === undefined && max === undefined) return true
  return value != null && value >= (min ?? 0) && value <= (max ?? Infinity)
}

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
export function matchesFilters(f: z.infer<typeof filtersSchema>) {
  const query = fold(f.query)
  return (g: Pick<Product, 'title' | 'platform' | 'genre' | 'cost' | 'gb'>) =>
    (!f.system || g.platform === f.system) &&
    (!f.category || g.genre === f.category) &&
    within(g.cost, f.costmin, f.costmax) &&
    within(g.gb, f.gbmin, f.gbmax) &&
    (!query || fold(g.title).includes(query))
}

export function compareGames(order: string) {
  const key = order.endsWith('gb') ? 'gb' : 'cost'
  const direction = order.startsWith('-') ? -1 : 1
  const collator = new Intl.Collator('es', { numeric: true })
  return (a: Product, b: Product) => {
    if (order !== 'title') {
      const x = a[key],
        y = b[key]
      if (x == null || y == null) return Number(x == null) - Number(y == null)
      if (x !== y) return direction * (x - y)
    }
    return collator.compare(a.title, b.title)
  }
}
