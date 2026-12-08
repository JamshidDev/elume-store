'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { ClockIcon, GridIcon, SearchIcon, XIcon } from './Icons'
import { startNav } from './NavProgress'
import { formatPrice, type Dict } from '@/lib/i18n'
import { scoreItem, search } from '@/lib/search'
import type { Lang } from '@/lib/types'

const RECENT_KEY = 'elume:recent-search'

export type SearchIndexItem = { id: string; href: string; title: string; price: number; image?: string; primary: string; secondary: string }
export type SearchCat = { slug: string; name: string; primary: string; secondary: string; count: number }

type Props = { lang: Lang; d: Pick<Dict, 'search' | 'searchPlaceholder' | 'sum' | 'allResults' | 'popularQueries' | 'categories' | 'nothingFound' | 'close' | 'recentSearches' | 'reset'>; index: SearchIndexItem[]; cats: SearchCat[] }

export function SearchBox(props: Props) {
  return (
    <Suspense fallback={<Box {...props} initial="" />}>
      <WithQuery {...props} />
    </Suspense>
  )
}

function WithQuery(props: Props) {
  const pathname = usePathname() || ''
  const q = useSearchParams().get('q') || ''
  return <Box {...props} initial={pathname.includes('/qidiruv') ? q : ''} key={pathname.includes('/qidiruv') ? q : 'x'} />
}

function Box({ lang, d, index, cats, initial }: Props & { initial: string }) {
  const router = useRouter()
  const [value, setValue] = useState(initial)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const wrap = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [recent, setRecent] = useState<string[]>([])

  // So'nggi qidiruvlar brauzerda saqlanadi — sahifa yangilansa ham yo'qolmaydi.
  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'))
    } catch {}
  }, [])
  const saveRecent = (list: string[]) => {
    setRecent(list)
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(list))
    } catch {}
  }
  const goSearch = (q: string) => {
    saveRecent([q, ...recent.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 8))
    router.push(`/${lang}/qidiruv?q=${encodeURIComponent(q)}`)
  }

  const query = value.trim()
  const { products, catHits } = useMemo(() => {
    if (!query) return { products: [], catHits: cats }
    return {
      products: search(query, index).items.slice(0, 6),
      catHits: cats.filter((c) => scoreItem(query, c) > 0).slice(0, 3),
    }
  }, [query, index, cats])

  const links = [...catHits.map((c) => `/${lang}/katalog/${c.slug}`), ...products.map((p) => p.href)]

  useEffect(() => {
    const onDown = (e: MouseEvent) => wrap.current && !wrap.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  useEffect(() => setActive(-1), [query])

  const close = () => {
    setOpen(false)
    input.current?.blur()
  }

  const submit = () => {
    if (active >= 0 && links[active]) router.push(links[active])
    else if (query) goSearch(query)
    else return
    startNav()
    close()
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((a) => Math.min(links.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(-1, a - 1))
    } else if (e.key === 'Escape') {
      close()
    }
  }

  return (
    <div ref={wrap} className="relative min-w-0 flex-1">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className={`relative z-50 flex h-10 overflow-hidden rounded-lg border bg-white transition-colors duration-200 ${open ? 'border-brand' : 'border-line'}`}
      >
        <label className="sr-only" htmlFor="site-search">
          {d.search}
        </label>
        <input
          ref={input}
          id="site-search"
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder={d.searchPlaceholder}
          className="min-w-0 flex-1 bg-transparent px-3 text-[15px] outline-none placeholder:text-ink-3 md:text-sm [&::-webkit-search-cancel-button]:hidden"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-suggest"
        />
        {value && (
          <button
            type="button"
            aria-label={d.close}
            onClick={() => {
              setValue('')
              input.current?.focus()
            }}
            className="px-2 text-ink-3 hover:text-ink"
          >
            <XIcon size={18} />
          </button>
        )}
        <button type="submit" aria-label={d.search} className="flex w-12 items-center justify-center bg-surface text-ink-2 hover:text-ink md:w-20">
          <SearchIcon size={20} />
        </button>
      </form>

      {open && (
        <>
          <div className="fixed inset-0 top-[61px] z-40 animate-fade-in bg-black/20 md:hidden" onClick={close} />
          <div
            id="search-suggest"
            className="fixed inset-x-0 top-[61px] z-50 max-h-[70vh] animate-drop-in overflow-y-auto border-t border-line/60 bg-white pb-2 shadow-card md:absolute md:top-12 md:rounded-xl md:border md:border-line/60"
          >
            {!query && recent.length > 0 && (
              <div className="px-2 pt-2">
                <div className="flex items-center justify-between px-2 py-1">
                  <p className="text-xs text-ink-3">{d.recentSearches}</p>
                  <button onClick={() => saveRecent([])} className="text-xs font-medium text-brand">
                    {d.reset}
                  </button>
                </div>
                {recent.map((r) => (
                  <div key={r} className="flex items-center rounded-lg hover:bg-surface">
                    <button
                      onClick={() => {
                        setValue(r)
                        goSearch(r)
                        startNav()
                        close()
                      }}
                      className="tap flex flex-1 items-center gap-3 px-2 py-2 text-left text-sm"
                    >
                      <ClockIcon size={18} className="text-ink-3" />
                      {r}
                    </button>
                    <button onClick={() => saveRecent(recent.filter((x) => x !== r))} aria-label={d.close} className="p-2 text-ink-3 hover:text-ink">
                      <XIcon size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {catHits.length > 0 && (
              <div className="px-2 pt-2">
                <p className="px-2 py-1 text-xs text-ink-3">{query ? d.categories : d.popularQueries}</p>
                {catHits.map((c, i) => (
                  <Link
                    key={c.slug}
                    href={`/${lang}/katalog/${c.slug}`}
                    onClick={close}
                    className={`tap flex items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-surface ${active === i ? 'bg-surface' : ''}`}
                  >
                    <GridIcon size={18} className="text-ink-3" />
                    <span className="flex-1">{c.name}</span>
                    <span className="text-xs text-ink-3">{c.count}</span>
                  </Link>
                ))}
              </div>
            )}

            {products.length > 0 && (
              <div className="px-2 pt-2">
                {products.map((p, i) => {
                  const idx = catHits.length + i
                  return (
                    <Link
                      key={p.id}
                      href={p.href}
                      onClick={close}
                      className={`tap flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-surface ${active === idx ? 'bg-surface' : ''}`}
                    >
                      <span className="relative h-12 w-9 shrink-0 overflow-hidden rounded-md bg-surface">
                        {p.image && <Image src={p.image} alt="" fill sizes="36px" className="object-cover" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 text-sm">{p.title}</span>
                        <span className="text-xs font-semibold">
                          {formatPrice(p.price)} {d.sum}
                        </span>
                      </span>
                    </Link>
                  )
                })}
              </div>
            )}

            {query && (
              products.length ? (
                <button onClick={submit} className="mx-4 mt-2 flex items-center gap-2 text-sm font-medium text-brand">
                  <SearchIcon size={16} />
                  {d.allResults}: «{query}»
                </button>
              ) : (
                <p className="px-4 py-4 text-sm text-ink-2">{d.nothingFound}</p>
              )
            )}
          </div>
        </>
      )}
    </div>
  )
}
