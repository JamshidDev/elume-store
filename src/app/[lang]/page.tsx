import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ProductGrid } from '@/components/ProductGrid'
import { BadgeIcon, CardIcon, ChevronRight, ShieldIcon, TruckIcon } from '@/components/Icons'
import { HeroCarousel, type Slide } from '@/components/HeroCarousel'
import { normalize } from '@/lib/search'
import { JsonLd } from '@/components/JsonLd'
import { getCategories, getProducts, getProductsByCategory, productPath, toCard } from '@/lib/catalog'
import { SITE_URL, t } from '@/lib/i18n'
import { alternates } from '@/lib/seo'
import type { Lang, Product } from '@/lib/types'

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return { alternates: alternates(params.lang, '') }
}

export default function Home({ params: { lang } }: { params: { lang: Lang } }) {
  const d = t(lang)
  const products = getProducts()
  const popular = [...products].sort((a, b) => b.reviewsCount - a.reviewsCount || (b.rating ?? 0) - (a.rating ?? 0))
  const fresh = [...products].sort((a, b) => Number(b.id) - Number(a.id))
  const categories = getCategories()

  // Haqiqiy eng katta chegirma — bannerdagi belgi uchun.
  const maxDiscount = (list: Product[]) =>
    Math.max(0, ...list.map((p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0)))
  const badge = (list: Product[]) => {
    const m = maxDiscount(list)
    return m >= 5 ? `−${m}% ${d.upTo}` : undefined
  }
  const pics = (list: Product[]) =>
    list.slice(0, 3).filter((p) => p.images[0]).map((p) => ({ src: p.images[0].src, href: `/${lang}/mahsulot/${productPath(p)}`, alt: p.title[lang] }))

  const gifts = products.filter((p) => /sovga toplami|toplami/.test(normalize(p.title.uz)))
  const winterCats = categories.filter((c) => /sharf|qolqop|bosh/.test(c.slug))
  const winter = winterCats.flatMap((c) => getProductsByCategory(c.slug)).sort((a, b) => b.reviewsCount - a.reviewsCount)

  const slides: Slide[] = [
    { key: 'brand', theme: 'emerald', eyebrow: 'ELUME', title: d.heroTitle, text: d.heroText, cta: d.heroCta, href: `/${lang}/katalog`, badge: badge(products), images: pics(popular) },
    ...(gifts.length
      ? [{ key: 'gift', theme: 'gold' as const, eyebrow: d.slogan.toUpperCase(), title: d.slideGiftTitle, text: d.slideGiftText, cta: d.slideGiftCta, href: `/${lang}/qidiruv?q=${encodeURIComponent(d.slideGiftQuery)}`, badge: badge(gifts), images: pics(gifts) }]
      : []),
    ...(winter.length
      ? [{ key: 'winter', theme: 'night' as const, eyebrow: d.newCollection.toUpperCase(), title: d.slideWinterTitle, text: d.slideWinterText, cta: d.slideWinterCta, href: `/${lang}/katalog/${winterCats[0].slug}`, badge: badge(winter), images: pics(winter) }]
      : []),
  ]

  const features = [
    { Icon: ShieldIcon, title: d.featSafeTitle, text: d.featSafeText, tone: 'bg-brand-soft text-brand' },
    { Icon: TruckIcon, title: d.featDeliveryTitle, text: d.featDeliveryText, tone: 'bg-[#EAF2FF] text-[#2563EB]' },
    { Icon: CardIcon, title: d.featPayTitle, text: d.featPayText, tone: 'bg-gold-soft text-gold-dark' },
    { Icon: BadgeIcon, title: d.featOriginalTitle, text: d.featOriginalText, tone: 'bg-[#FFF0F3] text-[#E11D48]' },
  ]

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Elume',
    url: `${SITE_URL}/${lang}`,
    inLanguage: lang,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/${lang}/qidiruv?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  }

  return (
    <div className="container">
      <JsonLd data={website} />

      <HeroCarousel slides={slides} safeText={d.safeBuyCta} />

      {/* Afzalliklar */}
      <section className="mt-3 grid grid-cols-2 gap-2 md:mt-4 md:grid-cols-4 md:gap-3">
        {features.map(({ Icon, title, text, tone }) => (
          <div key={title} className="flex items-center gap-3 rounded-2xl border border-line/70 bg-white p-3 md:p-4">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl md:h-12 md:w-12 ${tone}`}>
              <Icon size={24} />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold leading-4 md:text-sm">{title}</span>
              <span className="mt-0.5 block text-[11px] leading-4 text-ink-2 md:text-xs">{text}</span>
            </span>
          </div>
        ))}
      </section>

      {/* Turkumlar */}
      <section className="mt-8 md:mt-10">
        <h2 className="mb-3 text-xl font-bold md:mb-4 md:text-2xl">{d.categories}</h2>
        <div className="no-scrollbar -mx-3 flex snap-x gap-2.5 overflow-x-auto px-3 md:mx-0 md:grid md:grid-cols-5 md:gap-4 md:px-0">
          {categories.map((c, i) => {
            const imgs = getProductsByCategory(c.slug).slice(0, 2).map((p) => p.images[0]?.src).filter(Boolean)
            const tint = ['bg-brand-soft', 'bg-gold-soft', 'bg-[#EEF2FF]', 'bg-[#FFF0F3]', 'bg-[#EAF6FF]'][i % 5]
            return (
              <Link
                key={c.slug}
                href={`/${lang}/katalog/${c.slug}`}
                className={`tap group relative flex w-[42%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl ${tint} p-3 sm:w-[30%] md:w-auto`}
              >
                <span className="text-[13px] font-semibold leading-4 md:text-[15px] md:leading-5">{c.name[lang]}</span>
                <span className="mt-1 text-[11px] text-ink-2 md:text-xs">
                  {c.count} {d.productsCount}
                </span>
                <span className="relative mt-3 flex h-28 items-end justify-center md:h-36">
                  {imgs[1] && (
                    <span className="absolute bottom-0 right-1 aspect-[3/4] h-[78%] rotate-6 overflow-hidden rounded-lg shadow-md ring-2 ring-white transition-transform duration-300 group-hover:rotate-[9deg]">
                      <Image src={imgs[1]!} alt="" fill sizes="120px" quality={80} className="object-cover" />
                    </span>
                  )}
                  {imgs[0] && (
                    <span className="relative aspect-[3/4] h-full overflow-hidden rounded-lg shadow-lg ring-2 ring-white transition-transform duration-300 group-hover:-translate-y-1">
                      <Image src={imgs[0]!} alt={c.name[lang]} fill sizes="140px" quality={85} className="object-cover" />
                    </span>
                  )}
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <Section title={d.popular} href={`/${lang}/katalog`} more={d.more}>
        <ProductGrid items={popular.slice(0, 10).map((p) => toCard(p, lang))} lang={lang} priorityCount={4} />
      </Section>

      <Section title={d.newArrivals} href={`/${lang}/katalog`} more={d.more}>
        <ProductGrid items={fresh.slice(0, 10).map((p) => toCard(p, lang))} lang={lang} />
      </Section>

      {/* SEO matn bloki */}
      <section className="mt-12 rounded-2xl bg-surface p-5 text-sm leading-6 text-ink-2 md:p-8">
        <h2 className="mb-2 text-lg font-semibold text-ink">{d.aboutTitle}</h2>
        <p>{d.heroText}</p>
        <p className="mt-2">
          {categories.map((c, i) => (
            <span key={c.slug}>
              {i > 0 && ' · '}
              <Link href={`/${lang}/katalog/${c.slug}`} className="text-brand hover:underline">
                {c.name[lang]}
              </Link>
            </span>
          ))}
        </p>
      </section>
    </div>
  )
}

function Section({ title, href, more, children }: { title: string; href: string; more: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 md:mt-10">
      <div className="mb-3 flex items-center justify-between md:mb-4">
        <h2 className="text-xl font-bold md:text-2xl">{title}</h2>
        <Link href={href} className="flex items-center text-sm text-brand">
          {more}
          <ChevronRight size={16} />
        </Link>
      </div>
      {children}
    </section>
  )
}
