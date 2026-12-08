'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, ShieldIcon } from './Icons'

export type Slide = {
  key: string
  eyebrow: string
  title: string
  text: string
  cta: string
  href: string
  badge?: string
  images: { src: string; href: string; alt: string }[]
  theme: 'emerald' | 'gold' | 'night'
}

const THEMES = {
  emerald: { bg: 'bg-[radial-gradient(120%_140%_at_85%_0%,#0d6b4a_0%,#06402c_45%,#03261a_100%)]', glow: 'bg-gold/30', btn: 'bg-gold text-brand-deep hover:bg-[#f0c487]', eyebrow: 'gold-text' },
  gold: { bg: 'bg-[radial-gradient(120%_140%_at_85%_0%,#c08a4f_0%,#7a4b26_50%,#3b2414_100%)]', glow: 'bg-[#ffd9a0]/30', btn: 'bg-white text-[#5a3519] hover:bg-[#fff4e4]', eyebrow: 'text-[#ffe2b8]' },
  night: { bg: 'bg-[radial-gradient(120%_140%_at_85%_0%,#3b5ba5_0%,#1c3463_50%,#0c1a33_100%)]', glow: 'bg-[#9cc0ff]/25', btn: 'bg-white text-[#1c3463] hover:bg-[#eef3ff]', eyebrow: 'text-[#b9d0ff]' },
}

export function HeroCarousel({ slides, safeText, interval = 6000 }: { slides: Slide[]; safeText: string; interval?: number }) {
  const track = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  const go = useCallback(
    (i: number) => {
      const el = track.current
      if (!el) return
      const n = (i + slides.length) % slides.length
      el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' })
    },
    [slides.length],
  )

  // Avtomatik aylanish; foydalanuvchi tegsa yoki sichqoncha ustida bo'lsa to'xtaydi.
  useEffect(() => {
    if (paused || slides.length < 2) return
    const t = setInterval(() => go(idx + 1), interval)
    return () => clearInterval(t)
  }, [idx, paused, go, interval, slides.length])

  return (
    <section
      className="group relative mt-3 md:mt-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      aria-roledescription="carousel"
    >
      <div
        ref={track}
        onScroll={(e) => setIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-2xl md:rounded-3xl"
      >
        {slides.map((s, i) => {
          const th = THEMES[s.theme]
          return (
            <div key={s.key} className={`relative w-full shrink-0 snap-center overflow-hidden ${th.bg}`} aria-hidden={i !== idx}>
              <div className={`pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full blur-3xl ${th.glow}`} />
              <div className="hero-lines pointer-events-none absolute inset-0" />

              <div className="relative grid min-h-[230px] grid-cols-[1.25fr_1fr] items-center gap-2 px-4 pb-8 pt-5 sm:px-5 md:min-h-[380px] md:grid-cols-[1.1fr_1fr] md:gap-8 md:px-14 md:py-10">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-serif text-[11px] font-semibold tracking-[0.28em] md:text-xs ${th.eyebrow}`}>{s.eyebrow}</span>
                    {s.badge && (
                      <span className="rounded-full bg-sale px-2 py-0.5 text-[11px] font-bold text-white shadow-[0_4px_12px_-4px_rgb(240_64_64/0.7)] md:text-xs">
                        {s.badge}
                      </span>
                    )}
                  </div>
                  {i === 0 ? (
                    <h1 className="mt-2 font-serif text-[22px] font-semibold leading-[1.15] text-white sm:text-[26px] md:mt-4 md:text-[52px]">{s.title}</h1>
                  ) : (
                    <h2 className="mt-2 font-serif text-[22px] font-semibold leading-[1.15] text-white sm:text-[26px] md:mt-4 md:text-[52px]">{s.title}</h2>
                  )}
                  <p className="mt-1.5 line-clamp-2 text-xs leading-[18px] text-white/80 sm:line-clamp-3 sm:text-[13px] sm:leading-5 md:mt-4 md:max-w-md md:text-base md:leading-7">{s.text}</p>
                  <Link href={s.href} tabIndex={i === idx ? 0 : -1} className={`btn mt-3.5 h-9 whitespace-nowrap px-3.5 text-[13px] font-semibold shadow-lg sm:h-10 sm:px-4 sm:text-sm md:mt-7 md:h-12 md:px-6 md:text-[15px] ${th.btn}`}>
                    {s.cta}
                    <ArrowRight size={18} className="buy-arrow" />
                  </Link>
                  <p className="mt-3 hidden items-center gap-1.5 text-[13px] text-white/75 md:flex">
                    <ShieldIcon size={16} /> {safeText}
                  </p>
                </div>

                {/* Mahsulot kollaji */}
                <div className="relative h-full min-h-[180px] md:min-h-[300px]">
                  {s.images.slice(0, 3).map((im, k) => (
                    <Link
                      key={im.src}
                      href={im.href}
                      tabIndex={-1}
                      className={[
                        'absolute overflow-hidden rounded-xl bg-white/10 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.55)] ring-1 ring-white/20 transition-transform duration-500 hover:z-10 hover:scale-[1.04] md:rounded-2xl',
                        k === 0 && 'right-[14%] top-1/2 z-[2] aspect-[3/4] w-[70%] -translate-y-1/2 md:right-[24%] md:w-[46%]',
                        k === 1 && 'right-0 top-[2%] z-[1] hidden aspect-[3/4] w-[32%] rotate-[5deg] sm:block md:right-[2%]',
                        k === 2 && 'bottom-[2%] left-0 z-[1] hidden aspect-[3/4] w-[32%] -rotate-[6deg] md:block',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <Image src={im.src} alt={im.alt} fill sizes="(max-width: 768px) 40vw, 280px" quality={85} className="object-cover" priority={i === 0} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {slides.length > 1 && (
        <>
          <div className="absolute bottom-3 left-4 flex gap-1.5 sm:left-5 md:bottom-5 md:left-14">
            {slides.map((s, i) => (
              <button
                key={s.key}
                onClick={() => go(i)}
                aria-label={`${i + 1}`}
                className={`h-1.5 overflow-hidden rounded-full bg-white/35 transition-all duration-300 ${i === idx ? 'w-8' : 'w-1.5'}`}
              >
                {i === idx && !paused && <span key={idx} className="block h-full origin-left animate-[progress_linear_forwards] bg-white" style={{ animationDuration: `${interval}ms` }} />}
                {i === idx && paused && <span className="block h-full bg-white" />}
              </button>
            ))}
          </div>
          <button
            onClick={() => go(idx - 1)}
            aria-label="prev"
            className="tap absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-card transition-opacity group-hover:opacity-100 md:flex"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={() => go(idx + 1)}
            aria-label="next"
            className="tap absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-card transition-opacity group-hover:opacity-100 md:flex"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}
    </section>
  )
}
