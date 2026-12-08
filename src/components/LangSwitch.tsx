'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { CheckIcon } from './Icons'
import type { Lang } from '@/lib/types'

const NAMES: Record<Lang, string> = { uz: 'O‘zbekcha', ru: 'Русский' }

export function Flag({ lang, size = 22 }: { lang: Lang; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0 overflow-hidden rounded-full ring-1 ring-black/10">
      <defs>
        <clipPath id={`flag-${lang}`}>
          <circle cx="12" cy="12" r="12" />
        </clipPath>
      </defs>
      {lang === 'uz' ? (
        <g clipPath={`url(#flag-${lang})`}>
          <rect width="24" height="8" fill="#0099B5" />
          <rect y="8" width="24" height="8" fill="#fff" />
          <rect y="16" width="24" height="8" fill="#1EB53A" />
          <rect y="7.6" width="24" height="0.8" fill="#CE1126" />
          <rect y="15.6" width="24" height="0.8" fill="#CE1126" />
          <circle cx="6" cy="4" r="2.4" fill="#fff" />
          <circle cx="7" cy="4" r="2.1" fill="#0099B5" />
          <circle cx="10.5" cy="3" r="0.55" fill="#fff" />
          <circle cx="12.5" cy="3" r="0.55" fill="#fff" />
          <circle cx="10.5" cy="5" r="0.55" fill="#fff" />
          <circle cx="12.5" cy="5" r="0.55" fill="#fff" />
        </g>
      ) : (
        <g clipPath={`url(#flag-${lang})`}>
          <rect width="24" height="8" fill="#fff" />
          <rect y="8" width="24" height="8" fill="#0039A6" />
          <rect y="16" width="24" height="8" fill="#D52B1E" />
        </g>
      )}
    </svg>
  )
}

// Mobil: faqat bayroq; desktop: bayroq + til nomi. Bosilganda ikkala til ro'yxati ochiladi.
export function LangSwitch({ lang, className = '', compact = false }: { lang: Lang; className?: string; compact?: boolean }) {
  const pathname = usePathname() || `/${lang}`
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const hrefFor = (l: Lang) => {
    const qs = typeof window !== 'undefined' ? window.location.search : ''
    return pathname.replace(/^\/(uz|ru)/, `/${l}`) + qs
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={NAMES[lang]}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`tap flex items-center gap-1.5 rounded-lg ${compact ? 'h-10 w-10 justify-center bg-surface' : 'px-1 py-0.5 hover:text-ink'}`}
      >
        <Flag lang={lang} size={compact ? 24 : 16} />
        {!compact && NAMES[lang]}
      </button>

      {open && (
        <div role="menu" className="absolute right-0 top-full z-[70] mt-2 w-44 animate-drop-in overflow-hidden rounded-xl border border-line/60 bg-white p-1 shadow-card">
          {(['uz', 'ru'] as Lang[]).map((l) => (
            <Link
              key={l}
              role="menuitemradio"
              aria-checked={l === lang}
              href={hrefFor(l)}
              hrefLang={l}
              onClick={() => setOpen(false)}
              className={`tap flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm hover:bg-surface ${l === lang ? 'font-semibold text-ink' : 'text-ink-2'}`}
            >
              <Flag lang={l} size={20} />
              <span className="flex-1">{NAMES[l]}</span>
              {l === lang && <CheckIcon size={16} className="text-brand" />}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
