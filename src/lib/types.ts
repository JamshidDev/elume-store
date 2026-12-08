export const LANGS = ['uz', 'ru'] as const
export type Lang = (typeof LANGS)[number]
export type L10n = Record<Lang, string>

export type ProductImage = { src: string; width: number; height: number }

export type Variant = {
  sku: string
  label: L10n
  price: number | null
  inStock: boolean
  color?: string
  image?: string
}

export type Faq = { q: L10n; a: L10n }

// Qo'lda yoziladigan SEO matnlari: content/catalog/seo/<id>.json (sync ularni o'zgartirmaydi).
export type ProductSeo = {
  title?: L10n
  description?: L10n
  keywords?: Record<Lang, string[]>
  content?: L10n
  faq?: Faq[]
}

export type Product = {
  id: string
  slug: string
  uzumSlug: string
  title: L10n
  description: L10n
  category: { slug: string; name: L10n }
  defaultSku: string | null
  price: number
  minPrice: number
  maxPrice: number
  oldPrice: number | null
  orders: string | null
  rating: number | null
  reviewsCount: number
  inStock: boolean
  images: ProductImage[]
  variants: Variant[]
  updatedAt: string
  seo?: ProductSeo
}

export type Category = { slug: string; name: L10n; count: number; seo?: { title?: L10n; description?: L10n; content?: L10n } }
