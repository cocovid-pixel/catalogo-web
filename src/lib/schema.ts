import { z } from 'zod'

const text = z.string().trim().min(1)
const image = text.regex(
  /^\/(?!\/)(?!.*\.\.)[^?#]+\.(?:png|jpe?g|webp|avif|gif|svg)$/i,
  'Usa una imagen local de public',
)
const url = z.url({ protocol: /^https$/ })
const year = z.int().min(1950).max(2100)
const amount = z.int().nonnegative()
const phone = z
  .string()
  .trim()
  .regex(/^(?:\+?[1-9]\d{6,14})?$/)
  .optional()
export const platforms = z.enum(['PS5', 'PS4', 'PS3', 'Xbox 360', 'PC', 'Switch', 'Por confirmar'])
const fields = z
  .strictObject({
    title: text,
    platform: platforms,
    genre: text,
    cover: image,
    gb: z.number().positive().optional(),
    price: amount.optional(),
    rank: z.int().positive().optional(),
    feature: z.int().positive().optional(),
    description: text.optional(),
    banner: image.optional(),
    wordmark: image.optional(),
    developer: text.optional(),
    publisher: text.optional(),
    ps5Year: year.optional(),
    source: url.optional(),
    hidden: z.boolean().optional(),
    review: z.boolean().optional(),
    igdb: z.int().positive().optional(),
    igdbUrl: url.optional(),
    rating: amount.max(100).optional(),
    totalRating: amount.max(100).optional(),
    modes: text.optional(),
    summary: text.optional(),
    year: year.optional(),
  })
  .refine((g) => !g.feature || g.banner, {
    path: ['banner'],
    message: 'La portada principal necesita imagen panorámica',
  })
// Al guardar, Sveltia serializa los campos opcionales vacíos como null o ''.
function omitEmpty(value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== null && v !== ''))
}
export const gameSchema = z.preprocess(omitEmpty, fields)
const rateSchema = z.preprocess(
  omitEmpty,
  z
    .strictObject({
      group: text.refine(
        (s) => s.split(' / ').every((p) => p !== 'Por confirmar' && platforms.safeParse(p).success),
        'Plataforma desconocida',
      ),
      base: amount.optional(),
      step: z.number().nonnegative(),
      extra: amount,
    })
    .refine((r) => !r.extra || r.step > 0, {
      path: ['step'],
      message: 'El tramo debe ser positivo si hay incremento',
    }),
)
export const storeSchema = z.preprocess(
  omitEmpty,
  z
    .strictObject({
      name: text,
      logo: image,
      phone,
      rates: z.array(rateSchema).min(1),
    })
    .refine(
      (s) => {
        const list = s.rates.flatMap((r) => r.group.split(' / '))
        return new Set(list).size === list.length
      },
      { path: ['rates'], message: 'Tarifas duplicadas para una plataforma' },
    ),
)
export const dataSchema = z.strictObject({
  games: z.array(fields.safeExtend({ id: text, cost: amount.nullable() })),
  phone,
  name: text,
})
export const selectionSchema = z.array(text)
export type Game = z.infer<typeof gameSchema>
export type Rates = z.infer<typeof storeSchema>['rates']
export type Product = z.infer<typeof dataSchema>['games'][number]
export function validate<T>(schema: z.ZodType<T>, input: unknown, path: string): T {
  const result = schema.safeParse(input)
  if (!result.success) throw new Error(path + ' — ' + z.prettifyError(result.error))
  return result.data
}
