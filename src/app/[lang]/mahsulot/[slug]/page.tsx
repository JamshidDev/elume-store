import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { BuyBox } from '@/components/BuyBox'
import { Gallery } from '@/components/Gallery'
import { JsonLd } from '@/components/JsonLd'
import { ProductGrid } from '@/components/ProductGrid'
import { productQueries } from '@/lib/keywords'
import { getProductByPath, getProducts, getRelated, productPath, toCard } from '@/lib/catalog'
import { SITE_URL, t } from '@/lib/i18n'
import { abs, alternates, faqJsonLd, productDescription, productJsonLd, productKeywords, productTitle } from '@/lib/seo'
import { LANGS, type Lang } from '@/lib/types'

type Params = { lang: Lang; slug: string }

export const dynamicParams = false
export const generateStaticParams = () =>
  LANGS.flatMap((lang) => getProducts().map((p) => ({ lang, slug: productPath(p) })))

export function generateMetadata({ params }: { params: Params }): Metadata {
  const p = getProductByPath(params.slug)
  if (!p) return {}
  const { lang } = params
  const title = productTitle(p, lang, getProducts())
  const description = productDescription(p, lang)
  return {
    title,
    description,
    keywords: [...new Set([...productKeywords(p, lang), ...productQueries(p, lang)])],
    alternates: alternates(lang, `mahsulot/${productPath(p)}`),
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${lang}/mahsulot/${productPath(p)}`,
      images: p.images.slice(0, 4).map((i) => ({ url: abs(i.src), width: i.width, height: i.height, alt: p.title[lang] })),
    },
  }
}

export default function ProductPage({ params }: { params: Params }) {
  const p = getProductByPath(params.slug)
  if (!p) notFound()
  const { lang } = params
  const d = t(lang)
  const url = `${SITE_URL}/${lang}/mahsulot/${productPath(p)}`
  const faq = (p.seo?.faq || []).map((f) => ({ q: f.q[lang], a: f.a[lang] }))
  const related = getRelated(p).map((x) => toCard(x, lang))

  return (
    <div className="container pb-20 md:pb-0">
      <JsonLd data={productJsonLd(p, lang, url)} />
      {faq.length > 0 && <JsonLd data={faqJsonLd(faq)} />}

      <Breadcrumbs
        items={[
          { name: d.breadcrumbHome, url: `/${lang}` },
          { name: p.category.name[lang], url: `/${lang}/katalog/${p.category.slug}` },
          { name: p.title[lang], url: `/${lang}/mahsulot/${productPath(p)}` },
        ]}
      />

      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-8 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)]">
        <Gallery images={p.images} alt={p.title[lang]} />
        <div>
          <BuyBox
            id={p.id}
            lang={lang}
            title={p.title[lang]}
            price={p.price}
            oldPrice={p.oldPrice}
            defaultSku={p.defaultSku}
            rating={p.rating}
            reviewsCount={p.reviewsCount}
            orders={p.orders}
            inStock={p.inStock}
            variants={p.variants}
            d={d}
          />

          <section className="mt-8">
            <h2 className="mb-3 text-lg font-semibold">{d.description}</h2>
            {p.seo?.content?.[lang] && (
              <div className="mb-4 whitespace-pre-line text-sm leading-6 text-ink">{p.seo.content[lang]}</div>
            )}
            <div className="whitespace-pre-line text-sm leading-6 text-ink-2">{p.description[lang]}</div>
          </section>

          {faq.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 text-lg font-semibold">{d.faq}</h2>
              <div className="divide-y divide-line rounded-xl border border-line">
                {faq.map((f) => (
                  <details key={f.q} className="group p-4">
                    <summary className="cursor-pointer list-none text-sm font-medium marker:hidden">{f.q}</summary>
                    <p className="mt-2 text-sm leading-6 text-ink-2">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold md:text-2xl">{d.related}</h2>
          <ProductGrid items={related} lang={lang} />
        </section>
      )}
    </div>
  )
}
