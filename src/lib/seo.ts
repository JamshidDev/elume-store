import type { Metadata } from 'next'
import { SITE_URL } from './i18n'
import type { Lang, Product } from './types'

export const abs = (p: string) => (p.startsWith('http') ? p : `${SITE_URL}${p}`)

// Sahifa uchun canonical + hreflang (uz/ru, x-default = uz).
export function alternates(lang: Lang, pathAfterLang: string): Metadata['alternates'] {
  const tail = pathAfterLang ? `/${pathAfterLang.replace(/^\//, '')}` : ''
  return {
    canonical: `${SITE_URL}/${lang}${tail}`,
    languages: {
      uz: `${SITE_URL}/uz${tail}`,
      ru: `${SITE_URL}/ru${tail}`,
      'x-default': `${SITE_URL}/uz${tail}`,
    },
  }
}

export const clip = (s: string, n: number) => {
  const flat = s.replace(/\s+/g, ' ').trim()
  return flat.length <= n ? flat : flat.slice(0, n - 1).replace(/[\s,.;:–-]+\S*$/, '') + '…'
}

// Uzun nomni vergul bo'laklari bo'yicha qisqartiradi (ellipsissiz).
export function shortName(s: string, max: number) {
  const parts = s.split(/,\s*/)
  let out = parts[0]
  for (const part of parts.slice(1)) {
    if (`${out}, ${part}`.length > max) break
    out = `${out}, ${part}`
  }
  const res = out.length > max ? clip(out, max) : out
  // Yopilmagan qavsni kesib tashlash: "kamar (remen" → "kamar".
  const open = res.lastIndexOf('(')
  return open > res.lastIndexOf(')') ? res.slice(0, open).replace(/[\s,—-]+$/, '') : res
}

// Bir xil nomli mahsulotlarni ajratish uchun nomdagi farqli bo'lak (yoki rang).
function distinct(p: Product, lang: Lang, all: Product[], max: number) {
  const base = shortName(p.title[lang], max)
  const twins = all.filter((o) => o.id !== p.id && shortName(o.title[lang], max) === base)
  if (!twins.length) return base
  const parts = p.title[lang].split(/,\s*/).slice(1)
  const extra =
    parts.find((part) => twins.every((o) => !o.title[lang].includes(part))) ||
    p.variants.map((v) => (typeof v.label === 'string' ? v.label : v.label?.[lang])).find((l) => l && twins.every((o) => !o.variants.some((w) => (typeof w.label === 'string' ? w.label : w.label?.[lang]) === l))) ||
    p.id
  return `${clip(base, max - Math.min(extra.length, 22) - 2)}, ${clip(extra, 22)}`
}

// Sarlavha "| Elume" bilan birga ~65 belgidan oshmasin (Google kesmasligi uchun).
export function productTitle(p: Product, lang: Lang, all: Product[] = []) {
  if (p.seo?.title?.[lang]) return p.seo.title[lang]
  return lang === 'uz' ? `${distinct(p, lang, all, 42)} — sotib olish` : `${distinct(p, lang, all, 47)} — купить`
}

export function productDescription(p: Product, lang: Lang) {
  if (p.seo?.description?.[lang]) return p.seo.description[lang]
  const price = p.minPrice.toLocaleString('ru-RU')
  const lead = lang === 'uz' ? `${price} so‘mdan. Uzum Market orqali yetkazib berish.` : `от ${price} сум. Доставка через Uzum Market.`
  return clip(`${shortName(p.title[lang], 70)}. ${lead} ${p.description[lang]}`, 158)
}

export function productKeywords(p: Product, lang: Lang) {
  const own = p.seo?.keywords?.[lang] || []
  const cat = p.category.name[lang].toLowerCase()
  const auto =
    lang === 'uz'
      ? [cat, `${cat} narxi`, `${cat} sotib olish`, `${cat} toshkent`, `${cat} uzum`, 'elume']
      : [cat, `${cat} цена`, `купить ${cat}`, `${cat} ташкент`, `${cat} uzum`, 'elume']
  return [...new Set([...own, ...auto])]
}

export function productJsonLd(p: Product, lang: Lang, url: string) {
  const offers =
    p.maxPrice > p.minPrice
      ? {
          '@type': 'AggregateOffer',
          priceCurrency: 'UZS',
          lowPrice: p.minPrice,
          highPrice: p.maxPrice,
          offerCount: p.variants.length,
          availability: `https://schema.org/${p.inStock ? 'InStock' : 'OutOfStock'}`,
          url,
        }
      : {
          '@type': 'Offer',
          priceCurrency: 'UZS',
          price: p.price,
          availability: `https://schema.org/${p.inStock ? 'InStock' : 'OutOfStock'}`,
          itemCondition: 'https://schema.org/NewCondition',
          url,
        }
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.title[lang],
    description: clip(p.description[lang], 4900),
    image: p.images.map((i) => abs(i.src)),
    sku: p.id,
    brand: { '@type': 'Brand', name: 'Elume' },
    category: p.category.name[lang],
    offers,
    ...(p.rating && p.reviewsCount > 0
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviewsCount, bestRating: 5 } }
      : {}),
  }
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.url) })),
  }
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }
}
