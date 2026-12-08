'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { ProductCard } from './ProductCard'
import { GridSkeleton } from './Skeletons'
import { CheckIcon, FilterIcon, SortIcon, XIcon } from './Icons'
import { formatPrice, type Dict } from '@/lib/i18n'
import { search } from '@/lib/search'
import type { CardData } from '@/lib/catalog'
import type { Lang } from '@/lib/types'

type Cat = { slug: string; name: string }
type Props = {
  items: CardData[]
  lang: Lang
  d: Dict
  categories: Cat[]
  // link — turkumlar alohida sahifalar (SEO); filter — qidiruv natijasini ?cat= bilan toraytiradi.
  categoryMode: 'link' | 'filter'
  activeSlug?: string
  searchMode?: boolean
}

type Params = { get: (k: string) => string | null }
type Setter = (patch: Record<string, string | null>) => void

const SORTS = ['popular', 'price_asc', 'price_desc', 'new', 'discount', 'rating'] as const

export function ProductBrowser(props: Props) {
  // Statik HTML'da (SEO) to'liq ro'yxat chiqadi, filtrlar brauzerda qo'llanadi.
  const empty: Params = { get: () => null }
  const fallback = props.searchMode ? <Skeleton /> : <Browser {...props} params={empty} set={() => {}} />
  return (
    <Suspense fallback={fallback}>
      <LiveBrowser {...props} />
    </Suspense>
  )
}

function LiveBrowser(props: Props) {
  const sp = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const set: Setter = (patch) => {
    const next = new URLSearchParams(sp.toString())
    for (const [k, v] of Object.entries(patch)) v ? next.set(k, v) : next.delete(k)
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }
  return <Browser {...props} params={sp} set={set} />
}

function Browser({ items, lang, d, categories, categoryMode, activeSlug, searchMode, params, set }: Props & { params: Params; set: Setter }) {
  const [sheet, setSheet] = useState(false)
  const [closing, setClosing] = useState(false)
  const closeSheet = () => {
    setClosing(true)
    setTimeout(() => {
      setSheet(false)
      setClosing(false)
    }, 200)
  }

  const q = searchMode ? (params.get('q') || '').trim() : ''
  const cat = categoryMode === 'filter' ? params.get('cat') : null
  const min = Number(params.get('min')) || 0
  const max = Number(params.get('max')) || 0
  const colors = new Set((params.get('color') || '').split(',').filter(Boolean))
  const stock = params.get('stock') === '1'
  const sale = params.get('sale') === '1'
  const sort = params.get('sort') || (q ? 'relevance' : 'popular')

  // Qidiruv + turkum — boshqa filtrlar uchun asos (facet sonlari shundan hisoblanadi).
  const { base, fuzzy, byCat } = useMemo(() => {
    const found = q ? search(q, items) : { items, fuzzy: false }
    const byCat = new Map<string, number>()
    found.items.forEach((i) => byCat.set(i.categorySlug, (byCat.get(i.categorySlug) || 0) + 1))
    return { base: cat ? found.items.filter((i) => i.categorySlug === cat) : found.items, fuzzy: found.fuzzy, byCat }
  }, [items, q, cat])

  const colorFacet = useMemo(() => {
    const m = new Map<string, { key: string; label: string; hex?: string; count: number }>()
    for (const it of base) {
      const seen = new Set<string>()
      for (const c of it.colors) {
        if (seen.has(c.key)) continue
        seen.add(c.key)
        const cur = m.get(c.key) || { ...c, count: 0 }
        cur.count++
        m.set(c.key, cur)
      }
    }
    return [...m.values()].sort((a, b) => b.count - a.count)
  }, [base])

  const priceBounds = useMemo(() => {
    const ps = base.map((i) => i.price)
    return { lo: Math.min(...ps, 0), hi: Math.max(...ps, 0) }
  }, [base])

  const list = useMemo(() => {
    let r = base.filter(
      (i) =>
        (!min || i.price >= min) &&
        (!max || i.price <= max) &&
        (!stock || i.inStock) &&
        (!sale || i.discount > 0) &&
        (!colors.size || i.colors.some((c) => colors.has(c.key))),
    )
    const by: Record<string, (a: CardData, b: CardData) => number> = {
      popular: (a, b) => b.orders - a.orders || b.reviewsCount - a.reviewsCount,
      price_asc: (a, b) => a.price - b.price,
      price_desc: (a, b) => b.price - a.price,
      new: (a, b) => Number(b.id) - Number(a.id),
      discount: (a, b) => b.discount - a.discount,
      rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviewsCount - a.reviewsCount,
    }
    if (by[sort]) r = [...r].sort(by[sort])
    return r
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, min, max, stock, sale, params.get('color'), sort])

  const activeCount = (min || max ? 1 : 0) + colors.size + (stock ? 1 : 0) + (sale ? 1 : 0) + (cat ? 1 : 0)
  const resetAll = () => set({ min: null, max: null, color: null, stock: null, sale: null, cat: null })

  const toggleColor = (key: string) => {
    const next = new Set(colors)
    next.has(key) ? next.delete(key) : next.add(key)
    set({ color: [...next].join(',') || null })
  }

  useEffect(() => {
    document.body.style.overflow = sheet ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [sheet])

  const sortLabels: Record<string, string> = {
    relevance: d.sortRelevance,
    popular: d.sortPopular,
    price_asc: d.sortPriceAsc,
    price_desc: d.sortPriceDesc,
    new: d.sortNew,
    discount: d.sortDiscount,
    rating: d.sortRating,
  }
  const sortOptions = q ? ['relevance', ...SORTS] : [...SORTS]

  const panel = (
    <FilterPanel
      d={d}
      lang={lang}
      categories={categories}
      categoryMode={categoryMode}
      activeSlug={activeSlug}
      cat={cat}
      byCat={byCat}
      total={categoryMode === 'filter' ? [...byCat.values()].reduce((a, b) => a + b, 0) : items.length}
      setCat={(slug) => set({ cat: slug })}
      min={min}
      max={max}
      bounds={priceBounds}
      setPrice={(lo, hi) => set({ min: lo ? String(lo) : null, max: hi ? String(hi) : null })}
      colorFacet={colorFacet}
      colors={colors}
      toggleColor={toggleColor}
      stock={stock}
      sale={sale}
      setFlag={(k, v) => set({ [k]: v ? '1' : null })}
    />
  )

  return (
    <div>
      {searchMode && (
        <h1 className="text-xl font-bold md:text-2xl">
          {q ? `«${q}»` : d.search}
          <span className="ml-2 text-sm font-normal text-ink-3">
            {list.length} {d.sortHint}
          </span>
        </h1>
      )}

      {/* Mobil asboblar qatori */}
      <div className="sticky top-[61px] z-30 -mx-3 mt-3 flex gap-2 border-b border-line/60 bg-white px-3 py-2 lg:hidden">
        <button onClick={() => setSheet(true)} className="tap flex h-9 items-center gap-1.5 rounded-lg bg-surface px-3 text-[13px] font-medium">
          <FilterIcon size={18} />
          {d.filters}
          {activeCount > 0 && <span className="ml-0.5 rounded-full bg-brand px-1.5 text-2xs text-white">{activeCount}</span>}
        </button>
        <SortSelect value={sort} options={sortOptions} labels={sortLabels} onChange={(v) => set({ sort: v })} title={d.sort} />
      </div>

      <div className="mt-4 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8">
        <aside className="hidden lg:block">
          <div className="sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto pb-6 pr-1">{panel}</div>
        </aside>

        <div>
          <div className="mb-4 hidden items-center justify-between gap-4 lg:flex">
            <p className="text-sm text-ink-2">
              {list.length} {d.sortHint}
            </p>
            <SortSelect value={sort} options={sortOptions} labels={sortLabels} onChange={(v) => set({ sort: v })} title={d.sort} />
          </div>

          {activeCount > 0 && (
            <div className="no-scrollbar -mx-3 mb-4 flex gap-2 overflow-x-auto px-3 lg:mx-0 lg:flex-wrap lg:px-0">
              {cat && <Chip onClear={() => set({ cat: null })}>{categories.find((c) => c.slug === cat)?.name}</Chip>}
              {(min || max) > 0 && (
                <Chip onClear={() => set({ min: null, max: null })}>
                  {min ? `${formatPrice(min)} ${d.priceFrom}` : ''} {max ? `${formatPrice(max)} ${d.priceTo}` : ''}
                </Chip>
              )}
              {[...colors].map((k) => (
                <Chip key={k} onClear={() => toggleColor(k)}>
                  {colorFacet.find((c) => c.key === k)?.label || k}
                </Chip>
              ))}
              {stock && <Chip onClear={() => set({ stock: null })}>{d.onlyInStock}</Chip>}
              {sale && <Chip onClear={() => set({ sale: null })}>{d.onlySale}</Chip>}
              <button onClick={resetAll} className="shrink-0 px-2 text-[13px] font-medium text-brand">
                {d.reset}
              </button>
            </div>
          )}

          {fuzzy && list.length > 0 && <p className="mb-4 text-sm text-ink-2">{d.fuzzyNote}</p>}

          {list.length ? (
            <div key={list.map((x) => x.id).join()} className="grid animate-fade-in grid-cols-2 gap-x-2 gap-y-5 sm:grid-cols-3 md:gap-x-4 md:gap-y-6 xl:grid-cols-4">
              {list.map((p, i) => (
                <ProductCard key={p.id} p={p} labels={d} priority={i < 4} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-surface px-6 py-16 text-center">
              <p className="font-medium">{d.nothingFound}</p>
              {activeCount > 0 && (
                <button onClick={resetAll} className="btn-primary mt-4 h-10 px-5 text-sm">
                  {d.reset}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobil filtr oynasi (pastdan chiqadi) */}
      {sheet && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={d.filters}>
          <div className={`absolute inset-0 bg-black/40 ${closing ? 'animate-fade-out' : 'animate-fade-in'}`} onClick={closeSheet} />
          <div className={`absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-2xl bg-white ${closing ? 'animate-sheet-out' : 'animate-sheet-in'}`}>
            <span className="mx-auto mt-2 h-1 w-10 rounded-full bg-line" />
            <div className="flex items-center justify-between border-b border-line/60 px-4 py-3">
              <p className="text-base font-semibold">{d.filters}</p>
              <button onClick={closeSheet} aria-label={d.close} className="tap -mr-2 p-2 text-ink-2">
                <XIcon size={22} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">{panel}</div>
            <div className="pb-safe flex gap-2 border-t border-line/60 px-4 py-3">
              <button onClick={resetAll} className="btn h-12 bg-surface px-5 text-[15px] text-ink">
                {d.reset}
              </button>
              <button onClick={closeSheet} className="btn-primary h-12 flex-1 text-[15px]">
                {d.show} · {list.length}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function SortSelect({ value, options, labels, onChange, title }: { value: string; options: string[]; labels: Record<string, string>; onChange: (v: string) => void; title: string }) {
  return (
    <label className="tap relative flex h-9 flex-1 items-center gap-1.5 rounded-lg bg-surface px-3 text-[13px] font-medium lg:flex-none">
      <SortIcon size={18} />
      <span className="truncate">{labels[value]}</span>
      <select
        aria-label={title}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {labels[o]}
          </option>
        ))}
      </select>
    </label>
  )
}

function Chip({ children, onClear }: { children: React.ReactNode; onClear: () => void }) {
  return (
    <button onClick={onClear} className="tap flex shrink-0 animate-fade-in items-center gap-1 rounded-full bg-brand-soft py-1.5 pl-3 pr-2 text-[13px] font-medium text-brand">
      {children}
      <XIcon size={14} />
    </button>
  )
}

type PanelProps = {
  d: Dict
  lang: Lang
  categories: Cat[]
  categoryMode: 'link' | 'filter'
  activeSlug?: string
  cat: string | null
  byCat: Map<string, number>
  total: number
  setCat: (slug: string | null) => void
  min: number
  max: number
  bounds: { lo: number; hi: number }
  setPrice: (lo: number, hi: number) => void
  colorFacet: { key: string; label: string; hex?: string; count: number }[]
  colors: Set<string>
  toggleColor: (k: string) => void
  stock: boolean
  sale: boolean
  setFlag: (k: 'stock' | 'sale', v: boolean) => void
}

function FilterPanel(p: PanelProps) {
  const { d } = p
  const [lo, setLo] = useState(p.min ? String(p.min) : '')
  const [hi, setHi] = useState(p.max ? String(p.max) : '')
  useEffect(() => {
    setLo(p.min ? String(p.min) : '')
    setHi(p.max ? String(p.max) : '')
  }, [p.min, p.max])
  const applyPrice = () => p.setPrice(Number(lo.replace(/\D/g, '')) || 0, Number(hi.replace(/\D/g, '')) || 0)

  const quick = [
    { label: `50 000 ${d.priceTo}`, lo: 0, hi: 50000 },
    { label: '50 000 – 100 000', lo: 50000, hi: 100000 },
    { label: `100 000 ${d.priceFrom}`, lo: 100000, hi: 0 },
  ]

  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-2 text-sm font-semibold">{d.category}</h3>
        <ul className="space-y-0.5 text-sm">
          {p.categoryMode === 'link' ? (
            <>
              <li>
                <Link href={`/${p.lang}/katalog`} className={`block rounded-lg px-2 py-1.5 hover:bg-surface ${!p.activeSlug ? 'font-semibold text-brand' : ''}`}>
                  {d.allProducts}
                </Link>
              </li>
              {p.categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/${p.lang}/katalog/${c.slug}`}
                    className={`block rounded-lg px-2 py-1.5 hover:bg-surface ${p.activeSlug === c.slug ? 'font-semibold text-brand' : ''}`}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </>
          ) : (
            <>
              <li>
                <button onClick={() => p.setCat(null)} className={`flex w-full justify-between rounded-lg px-2 py-1.5 hover:bg-surface ${!p.cat ? 'font-semibold text-brand' : ''}`}>
                  {d.allProducts} <span className="text-ink-3">{p.total}</span>
                </button>
              </li>
              {p.categories
                .filter((c) => p.byCat.get(c.slug))
                .map((c) => (
                  <li key={c.slug}>
                    <button
                      onClick={() => p.setCat(c.slug)}
                      className={`flex w-full justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-surface ${p.cat === c.slug ? 'font-semibold text-brand' : ''}`}
                    >
                      {c.name} <span className="text-ink-3">{p.byCat.get(c.slug)}</span>
                    </button>
                  </li>
                ))}
            </>
          )}
        </ul>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">{d.price}</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            applyPrice()
          }}
          className="flex items-center gap-2"
        >
          <input
            inputMode="numeric"
            value={lo}
            onChange={(e) => setLo(e.target.value)}
            onBlur={applyPrice}
            placeholder={`${d.priceFrom} ${formatPrice(p.bounds.lo)}`}
            className="h-10 w-full min-w-0 rounded-lg border border-line px-3 text-sm outline-none focus:border-brand"
          />
          <span className="text-ink-3">—</span>
          <input
            inputMode="numeric"
            value={hi}
            onChange={(e) => setHi(e.target.value)}
            onBlur={applyPrice}
            placeholder={`${d.priceTo} ${formatPrice(p.bounds.hi)}`}
            className="h-10 w-full min-w-0 rounded-lg border border-line px-3 text-sm outline-none focus:border-brand"
          />
          <button type="submit" className="sr-only">
            OK
          </button>
        </form>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {quick.map((r) => {
            const on = p.min === r.lo && p.max === r.hi
            return (
              <button
                key={r.label}
                onClick={() => (on ? p.setPrice(0, 0) : p.setPrice(r.lo, r.hi))}
                className={`tap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${on ? 'bg-ink text-white' : 'bg-surface hover:bg-line'}`}
              >
                {r.label}
              </button>
            )
          })}
        </div>
      </section>

      {p.colorFacet.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-semibold">{d.color}</h3>
          <ul className="space-y-0.5">
            {p.colorFacet.slice(0, 12).map((c) => {
              const on = p.colors.has(c.key)
              return (
                <li key={c.key}>
                  <button onClick={() => p.toggleColor(c.key)} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-surface">
                    <span className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${on ? 'border-brand bg-brand text-white' : 'border-line'}`}>
                      {on && <CheckIcon size={14} />}
                    </span>
                    {c.hex && <span className="h-4 w-4 rounded-full border border-line" style={{ background: c.hex }} />}
                    <span className="flex-1 text-left">{c.label}</span>
                    <span className="text-xs text-ink-3">{c.count}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className="space-y-1">
        <Toggle on={p.stock} onClick={() => p.setFlag('stock', !p.stock)}>
          {d.onlyInStock}
        </Toggle>
        <Toggle on={p.sale} onClick={() => p.setFlag('sale', !p.sale)}>
          {d.onlySale}
        </Toggle>
      </section>
    </div>
  )
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} role="switch" aria-checked={on} className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-surface">
      {children}
      <span className={`relative h-6 w-10 rounded-full transition ${on ? 'bg-brand' : 'bg-line'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-200 ${on ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
    </button>
  )
}

function Skeleton() {
  return (
    <div>
      <div className="skeleton h-7 w-48 rounded-lg" />
      <div className="mt-6">
        <GridSkeleton />
      </div>
    </div>
  )
}
