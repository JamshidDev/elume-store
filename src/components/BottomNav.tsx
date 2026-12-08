'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { GridIcon, HomeIcon, SearchIcon, SendIcon, StoreIcon } from './Icons'
import { TELEGRAM_URL, UZUM_SHOP_URL, t } from '@/lib/i18n'
import type { Lang } from '@/lib/types'

export function BottomNav({ lang }: { lang: Lang }) {
  const pathname = usePathname() || ''
  const d = t(lang)
  // Mahsulot sahifasida o'rniga "Sotib olish" paneli chiqadi.
  if (pathname.includes('/mahsulot/')) return null

  const items = [
    { href: `/${lang}`, label: d.home, Icon: HomeIcon, active: pathname === `/${lang}` },
    { href: `/${lang}/katalog`, label: d.catalog, Icon: GridIcon, active: pathname.startsWith(`/${lang}/katalog`) },
    { href: `/${lang}/qidiruv`, label: d.search, Icon: SearchIcon, active: pathname.startsWith(`/${lang}/qidiruv`) },
    ...(TELEGRAM_URL ? [{ href: TELEGRAM_URL, label: d.contact, Icon: SendIcon, active: false, external: true }] : []),
    { href: UZUM_SHOP_URL, label: 'Uzum', Icon: StoreIcon, active: false, external: true },
  ]

  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line/70 bg-white md:hidden">
      <ul className="flex h-14">
        {items.map(({ href, label, Icon, active, ...rest }) => {
          const cls = `tap flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors duration-200 ${active ? 'text-brand' : 'text-ink-3'}`
          return (
            <li key={label} className="flex-1">
              {'external' in rest ? (
                <a href={href} target="_blank" rel="noopener" className={cls}>
                  <Icon size={24} />
                  {label}
                </a>
              ) : (
                <Link href={href} className={cls}>
                  <Icon size={24} className={active ? 'animate-pop' : ''} />
                  {label}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
