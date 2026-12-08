import 'server-only'
import fs from 'node:fs'
import path from 'node:path'
import type { Category, Lang, Product, ProductSeo } from './types'
import { normalize } from './search'

const DIR = path.join(process.cwd(), 'content/catalog')

const readJson = <T>(file: string, fallback: T): T => {
  try {
    return JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8')) as T
  } catch {
    return fallback
  }
}

let cache: { products: Product[]; categories: Category[] } | null = null

function load() {
  if (cache) return cache
  const products = readJson<Product[]>('products.json', []).map((p) => ({
    ...p,
    seo: readJson<ProductSeo | undefined>(`seo/${p.id}.json`, undefined),
  }))
  const catSeo = readJson<Record<string, Category['seo']>>('categories.seo.json', {})
  const categories = readJson<Category[]>('categories.json', []).map((c) => ({ ...c, seo: catSeo[c.slug] }))
  cache = { products, categories }
  return cache
}

export const getProducts = () => load().products
export const getCategories = () => load().categories
export const getCategory = (slug: string) => getCategories().find((c) => c.slug === slug)
export const getProductsByCategory = (slug: string) => getProducts().filter((p) => p.category.slug === slug)

export const productPath = (p: Pick<Product, 'slug' | 'id'>) => `${p.slug}-${p.id}`

export function getProductByPath(param: string) {
  const id = param.match(/(\d+)$/)?.[1]
  return getProducts().find((p) => p.id === id)
}

export const getProductById = (id: string) => getProducts().find((p) => p.id === id)

export function getRelated(p: Product, limit = 10) {
  const same = getProducts().filter((x) => x.id !== p.id && x.category.slug === p.category.slug)
  const other = getProducts().filter((x) => x.id !== p.id && x.category.slug !== p.category.slug)
  return [...same, ...other].slice(0, limit)
}

// Karta, qidiruv va filtrlar uchun yengil ko'rinish (client'ga yuboriladigan hajmni kamaytiradi).
export function toCard(p: Product, lang: Lang) {
  const colors = p.variants
    .filter((v) => v.label[lang])
    .map((v) => ({ key: normalize(v.label.uz), label: v.label[lang], hex: v.color }))
  return {
    id: p.id,
    href: `/${lang}/mahsulot/${productPath(p)}`,
    title: p.title[lang],
    price: p.price,
    oldPrice: p.oldPrice,
    discount: p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0,
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    orders: parseInt(p.orders || '0', 10) || 0,
    inStock: p.inStock,
    images: p.images.slice(0, 4).map((i) => i.src),
    category: p.category.name[lang],
    categorySlug: p.category.slug,
    colors,
    primary: normalize(`${p.title.uz} ${p.title.ru} ${(p.seo?.keywords?.uz || []).join(' ')} ${(p.seo?.keywords?.ru || []).join(' ')}`),
    secondary: normalize(
      `${p.category.name.uz} ${p.category.name.ru} ${p.variants.map((v) => `${v.label.uz} ${v.label.ru}`).join(' ')} ${p.description.uz.slice(0, 400)}`,
    ),
  }
}
export type CardData = ReturnType<typeof toCard>
