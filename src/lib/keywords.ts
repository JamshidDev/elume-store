import 'server-only'
import fs from 'node:fs'
import path from 'node:path'
import { normalize, stem } from './search'
import type { Lang, Product } from './types'

type Kw = { q: string; score: number; src: string[] }
type Base = { updatedAt: string; categories: Record<string, Record<Lang, Kw[]>> }

const STOP = new Set(['uchun', 'dlya', 'iz', 'kupit', 'tsena', 'sotib', 'olish', 'narxi', 'toshkent', 'tashkent'])

let cache: Base | null = null
// content/keywords/keywords.json — `npm run keywords` bilan yangilanadi.
function load(): Base {
  if (cache) return cache
  const file = path.join(process.cwd(), 'content/keywords/keywords.json')
  cache = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { updatedAt: '', categories: {} }
  return cache!
}

export function categoryKeywords(slug: string, lang: Lang, n = 12): string[] {
  return (load().categories[slug]?.[lang] || []).slice(0, n).map((k) => k.q)
}

// Mahsulot nomiga mos keladigan real so'rovlar (kamida bitta umumiy so'z ildizi).
export function productQueries(p: Product, lang: Lang, n = 8): string[] {
  const own = new Set(normalize(`${p.title.uz} ${p.title.ru}`).split(' ').filter((w) => w.length > 2 && !STOP.has(w)).map(stem))
  return (load().categories[p.category.slug]?.[lang] || [])
    .map((k) => ({ q: k.q, hit: normalize(k.q).split(' ').filter((w) => own.has(stem(w))).length, score: k.score }))
    .filter((k) => k.hit > 0)
    .sort((a, b) => b.hit - a.hit || b.score - a.score)
    .slice(0, n)
    .map((k) => k.q)
}
