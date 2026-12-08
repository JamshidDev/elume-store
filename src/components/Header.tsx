import Image from 'next/image'
import Link from 'next/link'
import { Logo } from './Logo'
import { LangSwitch } from './LangSwitch'
import { GridIcon, SendIcon, ShieldIcon, StoreIcon } from './Icons'
import { SearchBox, type SearchCat, type SearchIndexItem } from './SearchBox'
import { TELEGRAM_URL, UZUM_SHOP_URL, t } from '@/lib/i18n'
import type { Lang } from '@/lib/types'

export type NavCategory = { slug: string; name: string; image?: string }

type Props = { lang: Lang; categories: NavCategory[]; searchIndex: SearchIndexItem[]; searchCats: SearchCat[] }

export function Header({ lang, categories, searchIndex, searchCats }: Props) {
  const d = t(lang)
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-white md:border-0">
      {/* Desktop yuqori qator */}
      <div className="hidden bg-surface md:block">
        <div className="container flex h-8 items-center justify-between text-[13px] text-ink-2">
          <span className="flex items-center gap-1.5 font-medium text-brand">
            <ShieldIcon size={15} /> {d.trustTitle} — {d.safeBuyCta.toLowerCase()}
          </span>
          <div className="flex items-center gap-5">
            <a href={UZUM_SHOP_URL} target="_blank" rel="noopener" className="text-brand hover:underline">
              {d.uzumShop}
            </a>
            {TELEGRAM_URL && (
              <a href={TELEGRAM_URL} target="_blank" rel="noopener" className="hover:text-ink">
                Telegram
              </a>
            )}
            <LangSwitch lang={lang} className="hover:text-ink" />
          </div>
        </div>
      </div>

      {/* Asosiy qator */}
      <div className="container flex items-center gap-2 py-2.5 sm:gap-3 md:gap-4 md:py-3">
        <div className="hidden md:block">
          <Logo lang={lang} />
        </div>
        <Link href={`/${lang}`} aria-label="Elume" className="shrink-0 md:hidden">
          <Image src="/images/brand/logo.webp" alt="Elume" width={40} height={40} className="rounded-lg" priority />
        </Link>
        <Link href={`/${lang}/katalog`} className="btn-soft hidden h-10 px-4 text-sm md:inline-flex">
          <GridIcon size={18} />
          {d.catalog}
        </Link>
        <SearchBox lang={lang} d={d} index={searchIndex} cats={searchCats} />
        <nav className="hidden items-center gap-1 text-sm md:flex">
          <a href={UZUM_SHOP_URL} target="_blank" rel="noopener" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-surface">
            <StoreIcon size={20} />
            Uzum
          </a>
          {TELEGRAM_URL && (
            <a href={TELEGRAM_URL} target="_blank" rel="noopener" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-surface">
              <SendIcon size={20} />
              Telegram
            </a>
          )}
        </nav>
        <LangSwitch lang={lang} compact className="shrink-0 md:hidden" />
      </div>

      {/* Kategoriyalar qatori */}
      <div className="hidden border-b border-line/60 md:block">
        <nav className="container no-scrollbar flex gap-5 overflow-x-auto pb-2" aria-label={d.categories}>
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/${lang}/katalog/${c.slug}`}
              className="flex shrink-0 items-center gap-1.5 text-[13px] text-ink hover:text-brand"
            >
              {c.image && (
                <Image src={c.image} alt="" width={24} height={24} className="h-6 w-6 rounded-full object-cover" />
              )}
              {c.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
