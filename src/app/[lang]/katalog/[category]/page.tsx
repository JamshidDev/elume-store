import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CategoryPage } from '@/components/CategoryPage'
import { getCategories, getCategory, getProductsByCategory } from '@/lib/catalog'
import { alternates } from '@/lib/seo'
import { categoryKeywords } from '@/lib/keywords'
import { LANGS, type Lang } from '@/lib/types'

type Params = { lang: Lang; category: string }

export const dynamicParams = false
export const generateStaticParams = () =>
  LANGS.flatMap((lang) => getCategories().map((c) => ({ lang, category: c.slug })))

function defaults(lang: Lang, name: string, count: number) {
  return lang === 'uz'
    ? {
        title: `${name} — narxlari, sotib olish`,
        description: `${name}: ${count} ta model Elume do‘konida. Narxlar, rasmlar, sharhlar. Uzum Market orqali tez yetkazib berish.`,
      }
    : {
        title: `${name} — цены, купить`,
        description: `${name}: ${count} моделей в магазине Elume. Цены, фото, отзывы. Быстрая доставка через Uzum Market.`,
      }
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const c = getCategory(params.category)
  if (!c) return {}
  const def = defaults(params.lang, c.name[params.lang], c.count)
  return {
    title: c.seo?.title?.[params.lang] || def.title,
    description: c.seo?.description?.[params.lang] || def.description,
    keywords: categoryKeywords(c.slug, params.lang, 15),
    alternates: alternates(params.lang, `katalog/${c.slug}`),
  }
}

export default function CategoryRoute({ params }: { params: Params }) {
  const c = getCategory(params.category)
  if (!c) notFound()
  const { lang } = params
  return (
    <CategoryPage
      lang={lang}
      title={c.name[lang]}
      intro={c.seo?.description?.[lang] || defaults(lang, c.name[lang], c.count).description}
      content={c.seo?.content?.[lang]}
      products={getProductsByCategory(c.slug)}
      activeSlug={c.slug}
      queries={categoryKeywords(c.slug, lang, 12)}
    />
  )
}
