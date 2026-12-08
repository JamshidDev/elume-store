import { ProductCard } from './ProductCard'
import { t } from '@/lib/i18n'
import type { CardData } from '@/lib/catalog'
import type { Lang } from '@/lib/types'

export function ProductGrid({ items, lang, priorityCount = 0 }: { items: CardData[]; lang: Lang; priorityCount?: number }) {
  const d = t(lang)
  const labels = { sum: d.sum, from: d.from, reviews: d.reviews, buy: d.buy, outOfStock: d.outOfStock }
  return (
    <div className="grid grid-cols-2 gap-x-2 gap-y-5 sm:grid-cols-3 md:gap-x-4 md:gap-y-6 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((p, i) => (
        <ProductCard key={p.id} p={p} labels={labels} priority={i < priorityCount} />
      ))}
    </div>
  )
}
