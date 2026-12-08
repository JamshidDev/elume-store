import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { Inter, Playfair_Display } from 'next/font/google'
import '@/styles/globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { BottomNav } from '@/components/BottomNav'
import { JsonLd } from '@/components/JsonLd'
import { NavProgress } from '@/components/NavProgress'
import { getCategories, getProducts, getProductsByCategory, productPath } from '@/lib/catalog'
import { normalize } from '@/lib/search'
import { SITE_URL, UZUM_SHOP_URL, TELEGRAM_URL, t } from '@/lib/i18n'
import { LANGS, type Lang } from '@/lib/types'

const inter = Inter({ subsets: ['latin', 'cyrillic'], variable: '--font-inter', display: 'swap' })
const serif = Playfair_Display({ subsets: ['latin', 'cyrillic'], weight: ['600'], variable: '--font-serif', display: 'swap' })

export const dynamicParams = false
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }))

export const viewport: Viewport = { themeColor: '#053022', width: 'device-width', initialScale: 1 }

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const d = t(params.lang)
  const title = params.lang === 'uz' ? `Elume — ${d.heroTitle.toLowerCase()} | Toshkent` : `Elume — ${d.heroTitle.toLowerCase()} | Ташкент`
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: '%s | Elume' },
    description: d.heroText,
    applicationName: 'Elume',
    openGraph: {
      type: 'website',
      siteName: 'Elume',
      locale: params.lang === 'uz' ? 'uz_UZ' : 'ru_RU',
      images: [{ url: '/images/brand/logo.webp', width: 512, height: 512 }],
    },
    twitter: { card: 'summary_large_image' },
    robots: { index: true, follow: true, googleBot: { 'max-image-preview': 'large', 'max-snippet': -1 } },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || undefined,
      yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || undefined,
    },
  }
}

export default function LangLayout({ children, params }: { children: React.ReactNode; params: { lang: Lang } }) {
  const { lang } = params
  if (!LANGS.includes(lang)) notFound()

  const categories = getCategories().map((c) => ({
    slug: c.slug,
    name: c.name[lang],
    image: getProductsByCategory(c.slug)[0]?.images[0]?.src,
  }))

  const searchIndex = getProducts().map((p) => ({
    id: p.id,
    href: `/${lang}/mahsulot/${productPath(p)}`,
    title: p.title[lang],
    price: p.price,
    image: p.images[0]?.src,
    primary: normalize(`${p.title.uz} ${p.title.ru}`),
    secondary: normalize(`${p.category.name.uz} ${p.category.name.ru} ${p.variants.map((v) => `${v.label.uz} ${v.label.ru}`).join(' ')}`),
  }))
  const searchCats = getCategories().map((c) => ({
    slug: c.slug,
    name: c.name[lang],
    count: c.count,
    primary: normalize(`${c.name.uz} ${c.name.ru}`),
    secondary: '',
  }))

  const org = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Elume',
    url: SITE_URL,
    logo: `${SITE_URL}/images/brand/logo.webp`,
    slogan: t(lang).slogan,
    sameAs: [UZUM_SHOP_URL, TELEGRAM_URL].filter(Boolean),
  }

  return (
    <html lang={lang} className={`${inter.variable} ${serif.variable}`}>
      <body className="flex min-h-screen flex-col">
        <JsonLd data={org} />
        <NavProgress />
        <Header lang={lang} categories={categories} searchIndex={searchIndex} searchCats={searchCats} />
        <main className="flex-1 pb-16 md:pb-0">{children}</main>
        <Footer lang={lang} categories={categories} />
        <BottomNav lang={lang} />
      </body>
    </html>
  )
}
