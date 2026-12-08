import type { Metadata } from 'next'
import { CategoryPage } from '@/components/CategoryPage'
import { getProducts } from '@/lib/catalog'
import { t } from '@/lib/i18n'
import { alternates } from '@/lib/seo'
import type { Lang } from '@/lib/types'

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const d = t(params.lang)
  const title = params.lang === 'uz' ? 'Katalog — erkaklar aksessuarlari va sovg‘alar' : 'Каталог — мужские аксессуары и подарки'
  return { title, description: d.catalogDesc, alternates: alternates(params.lang, 'katalog') }
}

export default function Catalog({ params: { lang } }: { params: { lang: Lang } }) {
  const d = t(lang)
  return <CategoryPage lang={lang} title={d.catalog} intro={d.heroText} products={getProducts()} />
}
