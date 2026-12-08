import type { MetadataRoute } from 'next'
import { getCategories, getProducts, productPath } from '@/lib/catalog'
import { SITE_URL } from '@/lib/i18n'
import { LANGS } from '@/lib/types'

export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (tail: string, priority: number, lastModified = new Date()): MetadataRoute.Sitemap =>
    LANGS.map((lang) => ({
      url: `${SITE_URL}/${lang}${tail}`,
      lastModified,
      priority,
      alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, `${SITE_URL}/${l}${tail}`])) },
    }))

  return [
    ...entry('', 1),
    ...entry('/katalog', 0.9),
    ...getCategories().flatMap((c) => entry(`/katalog/${c.slug}`, 0.8)),
    ...getProducts().flatMap((p) => entry(`/mahsulot/${productPath(p)}`, 0.7, new Date(p.updatedAt))),
  ]
}
