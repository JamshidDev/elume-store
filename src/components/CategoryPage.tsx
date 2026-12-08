import Link from 'next/link'
import { Breadcrumbs } from './Breadcrumbs'
import { ProductBrowser } from './ProductBrowser'
import { JsonLd } from './JsonLd'
import { getCategories, toCard } from '@/lib/catalog'
import { SITE_URL, t } from '@/lib/i18n'
import type { Lang, Product } from '@/lib/types'

type Props = { lang: Lang; title: string; intro?: string; content?: string; products: Product[]; activeSlug?: string; queries?: string[] }

export function CategoryPage({ lang, title, intro, content, products, activeSlug, queries = [] }: Props) {
  const d = t(lang)
  const crumbs = [
    { name: d.breadcrumbHome, url: `/${lang}` },
    { name: d.catalog, url: `/${lang}/katalog` },
    ...(activeSlug ? [{ name: title, url: `/${lang}/katalog/${activeSlug}` }] : []),
  ]
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${SITE_URL}/${lang}/mahsulot/${p.slug}-${p.id}`,
      name: p.title[lang],
    })),
  }

  return (
    <div className="container">
      <JsonLd data={itemList} />
      <Breadcrumbs items={crumbs} />
      <div className="flex items-baseline gap-2">
        <h1 className="text-2xl font-bold md:text-[28px]">{title}</h1>
        <span className="text-sm text-ink-3">
          {products.length} {d.sortHint}
        </span>
      </div>
      {intro && <p className="mt-2 max-w-3xl text-sm leading-6 text-ink-2">{intro}</p>}

      <nav className="no-scrollbar -mx-3 mt-4 flex gap-2 overflow-x-auto px-3 lg:hidden">
        <Chip href={`/${lang}/katalog`} active={!activeSlug}>
          {d.allProducts}
        </Chip>
        {getCategories().map((c) => (
          <Chip key={c.slug} href={`/${lang}/katalog/${c.slug}`} active={c.slug === activeSlug}>
            {c.name[lang]}
          </Chip>
        ))}
      </nav>

      <ProductBrowser
        items={products.map((p) => toCard(p, lang))}
        lang={lang}
        d={d}
        categories={getCategories().map((c) => ({ slug: c.slug, name: c.name[lang] }))}
        categoryMode="link"
        activeSlug={activeSlug}
      />

      {(content || queries.length > 0) && (
        <section className="mt-12 rounded-2xl bg-surface p-5 text-sm leading-6 text-ink-2 md:p-8">
          {content ? (
            <div className="whitespace-pre-line">{content}</div>
          ) : (
            <p>
              {lang === 'uz'
                ? `Elume do‘konida ${title.toLowerCase()}: ${queries.slice(0, 5).join(', ')}. Barcha mahsulotlar Uzum Market orqali xavfsiz sotib olinadi va yetkazib beriladi.`
                : `${title} в магазине Elume: ${queries.slice(0, 5).join(', ')}. Все товары безопасно покупаются и доставляются через Uzum Market.`}
            </p>
          )}
          {queries.length > 0 && (
            <>
              <h2 className="mt-5 text-[15px] font-semibold text-ink">{d.popularQueries}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {queries.map((q) => (
                  <Link key={q} href={`/${lang}/qidiruv?q=${encodeURIComponent(q)}`} className="tap rounded-full bg-white px-3 py-1.5 text-[13px] text-ink hover:bg-line">
                    {q}
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  )
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={`tap shrink-0 rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${active ? 'bg-ink text-white' : 'bg-surface text-ink hover:bg-line'}`}
    >
      {children}
    </Link>
  )
}
