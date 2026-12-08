import Link from 'next/link'
import { TELEGRAM_URL, UZUM_SHOP_URL, t } from '@/lib/i18n'
import type { Lang } from '@/lib/types'

export function Footer({ lang, categories }: { lang: Lang; categories: { slug: string; name: string }[] }) {
  const d = t(lang)
  return (
    <footer className="mt-12 bg-brand-deep pb-20 text-white/80 md:pb-0">
      <div className="container grid gap-8 py-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="gold-text font-serif text-3xl font-semibold tracking-[0.14em]">ELUME</p>
          <p className="mt-2 text-sm text-gold">{d.slogan}</p>
          <p className="mt-4 max-w-md text-sm leading-6">{d.heroText}</p>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-white">{d.categories}</p>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/${lang}/katalog/${c.slug}`} className="hover:text-gold">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-semibold text-white">{d.contact}</p>
          <ul className="space-y-2 text-sm">
            <li>
              <a href={UZUM_SHOP_URL} target="_blank" rel="noopener" className="hover:text-gold">
                {d.uzumShop}
              </a>
            </li>
            {TELEGRAM_URL && (
              <li>
                <a href={TELEGRAM_URL} target="_blank" rel="noopener" className="hover:text-gold">
                  Telegram
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container py-4 text-xs text-white/50">
          © {new Date().getFullYear()} Elume. {d.rights}
        </p>
      </div>
    </footer>
  )
}
