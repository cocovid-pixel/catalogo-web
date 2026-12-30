import { dataSchema, selectionSchema, type Product } from './schema'
import { money, size } from './precio'
import { reviewFor } from './resena'
import { compareGames, filtersSchema, matchesFilters } from './filtros'

type Nodes = {
  filters: HTMLFormElement
  query: HTMLInputElement
  system: HTMLSelectElement
  category: HTMLSelectElement
  order: HTMLSelectElement
  scene: HTMLImageElement
  wordmark: HTMLImageElement
  cart: HTMLDialogElement
  detail: HTMLDialogElement
}
function $<K extends string>(id: K) {
  return document.getElementById(id) as K extends keyof Nodes ? Nodes[K] : HTMLElement
}
const { games, phone, name } = dataSchema.parse(JSON.parse($('data').textContent!))
const byId = new Map(games.map((g) => [g.id, g]))
const ordered = (prop: 'rank' | 'feature') =>
  games.filter((g) => g[prop]).sort((a, b) => a[prop]! - b[prop]!)
const slides = ordered('feature').filter((g) => g.banner)
const genres = [...new Set(games.map((g) => g.genre))].sort((a, b) => a.localeCompare(b, 'es'))
const icon = (name: string) => $('icon-' + name).innerHTML
const esc = (val: unknown) =>
  String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const unique = (key: string): Set<string> => {
  try {
    return new Set(
      selectionSchema
        .parse(JSON.parse(localStorage.getItem('anonymous.' + key) || '[]'))
        .filter((id) => byId.has(id)),
    )
  } catch {
    return new Set()
  }
}
const basket = unique('cart'),
  likes = unique('likes')
function toggle(set: Set<string>, id: string) {
  if (set.has(id)) set.delete(id)
  else set.add(id)
  try {
    localStorage.setItem('anonymous.' + (set === likes ? 'likes' : 'cart'), JSON.stringify([...set]))
  } catch {}
}
let timer: number
function notify(msg: string) {
  $('notice').textContent = msg
  clearTimeout(timer)
  timer = window.setTimeout(() => ($('notice').textContent = ''), 2100)
}
function card(g: Product) {
  const {score,label}=reviewFor(g)
  const badge=score==null?'':`<span class="score" title="${label}"><span class="sr-only">${label}: </span>${icon('star')}${score}<span class="sr-only"> de 100</span></span>`
  return `<article class="game">
    <button class="open-game" data-info="${esc(g.id)}">
      <span class="poster"><img loading="lazy" src="${esc(g.cover)}" alt=""/>${badge}</span>
      <span class="truncate block font-semibold">${esc(g.title)}</span>
      <span class="caption">${money(g.cost)} <span>· ${size(g.gb)}</span></span>
    </button>
    <button class="quick" data-add="${esc(g.id)}"></button>
  </article>`
}
const shelves: [string, Product[], string][] = [
  ['Recomendados', ordered('rank'), 'destacados'],
  ...[
    'Acción',
    'Aventura',
    'Carreras',
    'RPG',
    'Deportes',
    'Terror',
    'Lucha',
    'Simulación',
    'Estrategia',
    'Plataformas',
  ].map((cat): [string, Product[], string] => [cat, games.filter((g) => g.genre === cat), cat]),
]
$('shelves').innerHTML = shelves
  .filter(([, list]) => list.length)
  .map(
    ([title, list, filter]) => `
  <section class="shelf" aria-label="${title}">
    <div class="flex items-center justify-between">
      <h2>${title}</h2>
      <div class="row-tools">
        <button data-filter="${filter}">Ver todos ${icon('right')}</button>
        <button class="round" data-scroll="-1" aria-label="Anterior en ${title}">${icon('left')}</button>
        <button class="round" data-scroll="1" aria-label="Siguiente en ${title}">${icon('right')}</button>
      </div>
    </div>
    <div class="rail">${list.slice(0, 18).map(card).join('')}</div>
  </section>`,
  )
  .join('')
function sync() {
  $('count').textContent = String(basket.size)
  document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach((btn) => {
    const g = byId.get(btn.dataset.add!)!
    const on = basket.has(g.id),
      quick = btn.classList.contains('quick')
    const label = on ? 'Quitar del carrito' : 'Añadir al carrito'
    btn.classList.toggle('chosen', on)
    btn.setAttribute('aria-label', (on && !quick ? 'En el carrito · ' : '') + label + ' · ' + g.title)
    btn.innerHTML =
      icon(on ? 'check' : quick ? 'plus' : 'cart') + (quick ? '' : on ? 'En el carrito' : label)
  })
}
let index = 0
function showSlide(i: number) {
  index = (i + slides.length) % slides.length
  const g = slides[index]
  $('scene').src = g.banner!
  $('wordmark').hidden = !g.wordmark
  if (g.wordmark) $('wordmark').src = g.wordmark
  $('wordmark').alt = g.title
  $('headline').hidden = !!g.wordmark
  $('headline').textContent = g.title
  $('platform').textContent = g.platform
  $('genre').textContent = g.genre
  $('summary').textContent = reviewFor(g).description
  $('price').textContent = money(g.cost)
  $('weight').textContent = size(g.gb)
  $('buy').dataset.add = $('details').dataset.info = g.id
  document
    .querySelectorAll('.dot')
    .forEach((b, n) => b.setAttribute('aria-current', String(n === index)))
  sync()
}
let start: Touch
$('hero')?.addEventListener('touchstart', (e) => (start = e.touches[0]), { passive: true })
$('hero')?.addEventListener('touchend', (e) => {
  const t = e.changedTouches[0],
    dx = start.clientX - t.clientX
  if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(t.clientY - start.clientY) * 1.6)
    showSlide(index + Math.sign(dx))
})
genres.forEach((c) => $('category').add(new Option(c, c)))
new Set(games.map((g) => g.platform)).forEach((p) => $('system').add(new Option(p, p)))
$('menu').innerHTML = genres.map((c) => `<button data-filter="${esc(c)}">${esc(c)}</button>`).join('')
let mode = 'inicio',
  limit = 36
function filter() {
  const parsed = filtersSchema.safeParse(Object.fromEntries(new FormData($('filters'))))
  const errors = parsed.error?.issues ?? []
  $('filter-error').textContent = [...new Set(errors.map((e) => e.message))].join(' ')
  for (const input of $('filters').querySelectorAll('input')) {
    input.setAttribute('aria-invalid', String(errors.some((e) => e.path[0] === input.name)))
  }
  if (!parsed.success) {
    $('matches').textContent = 'Revisa los filtros'
    $('grid').replaceChildren()
    $('more').hidden = true
    return
  }
  const matches = matchesFilters(parsed.data)
  const list = (mode === 'destacados' ? ordered('rank') : games)
    .filter((g) => (mode !== 'lista' || likes.has(g.id)) && matches(g))
    .sort(compareGames($('order').value))
  $('matches').textContent = list.length
    ? list.length + ' juego' + (list.length === 1 ? '' : 's')
    : mode === 'lista' && !likes.size
      ? 'Guarda tus favoritos con el corazón de cada ficha.'
      : 'Sin coincidencias. Prueba otro título o cambia los filtros.'
  $('grid').innerHTML = list.slice(0, limit).map(card).join('')
  $('more').hidden = list.length <= limit
  sync()
}
function navigate(view: string, cat = '') {
  mode = view
  $('home').hidden = mode !== 'inicio'
  $('browse').hidden = mode === 'inicio'
  document
    .querySelectorAll<HTMLButtonElement>('nav [data-view]')
    .forEach((btn) => btn.classList.toggle('active', btn.dataset.view === mode))
  if (mode !== 'inicio') {
    $('section-title').textContent =
      mode === 'lista' ? 'Mi lista' : mode === 'destacados' ? 'Recomendados' : 'Catálogo'
    resetFilters(cat)
  }
  window.scrollTo(0, 0)
}
function resetFilters(category = '') {
  $('filters').reset()
  $('category').value = category
  $('order').value = 'title'
  refresh()
}
function refresh() {
  limit = 36
  filter()
}
$('filters').onsubmit = (e) => e.preventDefault()
$('filters').oninput = refresh
$('order').onchange = refresh
$('clear-filters').onclick = () => resetFilters()
$('more').onclick = () => {
  limit += 36
  filter()
}
$('search').onclick = () => {
  navigate('catalogo')
  $('query').focus()
}
function menu(open: boolean) {
  $('menu').hidden = !open
  $('genres').setAttribute('aria-expanded', String(open))
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('menu').hidden) {
    menu(false)
    $('genres').focus()
  }
})
const close = `<button class="round dismiss" data-close aria-label="Cerrar">${icon('x')}</button>`
function details(g: Product) {
  const id = esc(g.id)
  const {description}=reviewFor(g)
  const fields = [
    ['Plataforma', g.platform],
    ['Género', g.genre],
    ['Espacio', size(g.gb)],
    ['Lanzamiento en PS5', g.ps5Year],
    ['Estudio', g.developer],
    ['Distribuidora', g.publisher],
    ['Modos', g.modes],
    ['Año original', g.year],
    ['Usuarios de IGDB', g.rating != null ? g.rating + '/100' : null],
    ['Media de usuarios y crítica',g.totalRating!=null ? g.totalRating+'/100' : null],
  ]
  const url = String(g.igdbUrl || g.source || '')
  $('detail').innerHTML =
    close +
    `<div class="detail-layout">
    <img class="rounded-lg" src="${esc(g.cover)}" alt=""/>
    <div>
      <h2 id="game-title">${esc(g.title)}</h2>
      ${description ? `<p>${esc(description)}</p>` : ''}
      ${g.summary && g.summary!==description ? `<details><summary>Descripción de IGDB</summary><p>${esc(g.summary)}</p></details>` : ''}
      <dl>${fields
        .filter(([, v]) => v)
        .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`)
        .join('')}</dl>
      ${/^https:\/\//.test(url) ? `<a class="link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Ver en ${g.igdbUrl ? 'IGDB' : 'PlayStation'}</a>` : ''}
      <strong class="total">${money(g.cost)}</strong>
      ${g.review ? '<p>Consulta la disponibilidad y el precio antes de pedir.</p>' : ''}
      <div class="flex gap-2"><button class="primary" data-add="${id}"></button><button class="btn btn-circle btn-ghost" data-like="${id}" aria-label="Guardar en Mi lista" aria-pressed="${likes.has(g.id)}">${icon('heart')}</button></div>
    </div>
  </div>`
  sync()
  $('detail').showModal()
}
let orderText = ''
function cart() {
  const items = [...basket].map((id) => byId.get(id)!)
  const pending = items.some((g) => g.cost == null)
  const total = money(items.reduce((n, g) => n + (g.cost ?? 0), 0))
  const space =
    size(items.reduce((n, g) => n + (g.gb || 0), 0)) + (items.some((g) => !g.gb) ? ' (incompleto)' : '')
  const label = pending ? 'Subtotal conocido' : 'Total'
  orderText = [
    'Hola, ' + name + '. Quisiera pedir estos juegos:',
    ...items.map((g, i) => `${i + 1}. ${g.title} (${g.platform}) · ${size(g.gb)} · ${money(g.cost)}`),
    '',
    items.length + ' juego(s) · ' + space,
    label + ': ' + total,
    pending ? 'Quedan precios por confirmar.' : '',
  ]
    .join('\n')
    .trim()
  const url =
    'https://wa.me/' + String(phone || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(orderText)
  $('cart').innerHTML =
    close +
    `<h2 id="cart-title">Tu carrito</h2>` +
    (items.length
      ? `
    <div class="lines">${items
      .map(
        (g) => `<div class="line">
      <img src="${esc(g.cover)}" alt=""/>
      <div><b>${esc(g.title)}</b><p>${esc(g.platform)} · ${size(g.gb)}</p><strong>${money(g.cost)}</strong></div>
      <button data-remove="${esc(g.id)}" aria-label="Quitar ${esc(g.title)}">${icon('x')}</button>
    </div>`,
      )
      .join('')}</div>
    <div class="bill">
      <p>${items.length} ${items.length === 1 ? 'juego' : 'juegos'} · ${space}</p>
      <strong class="total flex justify-between"><span>${label}</span>${total}</strong>
      ${pending ? '<p>El subtotal excluye los precios pendientes.</p>' : ''}
      <a class="btn btn-success w-full" href="${url}" target="_blank" rel="noopener noreferrer">${icon('chat')} Pedir por WhatsApp</a>
      ${phone ? '' : '<small>Elige el contacto de la tienda en WhatsApp.</small>'}
      <button class="btn btn-ghost w-full" id="copy">${icon('copy')} Copiar pedido</button>
    </div>`
      : '<p>Tu carrito está vacío.</p><button data-close class="secondary">Seguir explorando</button>')
  if (!$('cart').open) $('cart').showModal()
}
$('basket').onclick = cart
document.addEventListener('click', async (e) => {
  const btn = e.target instanceof Element ? e.target.closest('button') : null
  menu(btn?.id === 'genres' && !!$('menu').hidden)
  if (!btn) return
  const d = btn.dataset
  if (d.view) navigate(d.view)
  if (d.filter)
    navigate(
      d.filter === 'destacados' ? 'destacados' : 'catalogo',
      d.filter === 'destacados' ? '' : d.filter,
    )
  if (d.slide) showSlide(+d.slide)
  if (d.step) showSlide(index + Number(d.step))
  if (d.scroll) {
    const row = btn.closest('section')!.querySelector('.rail')!
    const end = row.scrollWidth - row.clientWidth
    const dir = Number(d.scroll)
    row.scrollTo({
      left:
        dir > 0 && row.scrollLeft >= end - 2
          ? 0
          : dir < 0 && row.scrollLeft <= 2
            ? end
            : row.scrollLeft + dir * row.clientWidth * 0.93,
    })
  }
  if (d.info) details(byId.get(d.info)!)
  if (d.add || d.remove) {
    const id = (d.add || d.remove)!
    toggle(basket, id)
    sync()
    if (d.remove) cart()
    else if (!$('detail').open)
      notify(basket.has(id) ? 'Juego añadido al carrito' : 'Juego eliminado del carrito')
  }
  if (d.like) {
    toggle(likes, d.like)
    btn.setAttribute('aria-pressed', String(likes.has(d.like)))
    if (mode === 'lista') filter()
  }
  if ('close' in d) btn.closest('dialog')!.close()
  if (btn.id === 'copy') {
    try {
      await navigator.clipboard.writeText(orderText)
      btn.textContent = 'Pedido copiado'
    } catch {
      window.prompt('Copia tu pedido', orderText)
    }
  }
})
document.querySelectorAll('dialog').forEach((el) => el.setAttribute('closedby', 'any'))
sync()
