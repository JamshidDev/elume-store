import type { Metadata } from 'next'
import { ProductBrowser } from '@/components/ProductBrowser'
import { getCategories, getProducts, toCard } from '@/lib/catalog'
import { t } from '@/lib/i18n'
import type { Lang } from '@/lib/types'

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return { title: t(params.lang).search, robots: { index: false, follow: true } }
}

export default function SearchPage({ params: { lang } }: { params: { lang: Lang } }) {
  // Katalog kichik — qidiruv va filtrlar brauzerda ishlaydi, sahifa statik qoladi.
  return (
    <div className="container pt-4">
      <ProductBrowser
        items={getProducts().map((p) => toCard(p, lang))}
        lang={lang}
        d={t(lang)}
        categories={getCategories().map((c) => ({ slug: c.slug, name: c.name[lang] }))}
        categoryMode="filter"
        searchMode
      />
    </div>
  )
}
