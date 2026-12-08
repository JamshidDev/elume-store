'use client'

import { SmartImage } from './SmartImage'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { CartIcon, StarIcon } from './Icons'
import { BuyLink } from './BuyLink'
import { formatPrice, type Dict } from '@/lib/i18n'
import type { CardData } from '@/lib/catalog'

type Labels = Pick<Dict, 'sum' | 'from' | 'reviews' | 'buy' | 'outOfStock'>

export function ProductCard({ p, labels, priority = false }: { p: CardData; labels: Labels; priority?: boolean }) {
  const [idx, setIdx] = useState(0)
  const [warm, setWarm] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const imgs = p.images

  // Desktop: zonaga kirganda o'sha rasmga darhol o'tadi (Uzum kabi); mobil: barmoq bilan suriladi.
  const show = (i: number) => {
    const el = track.current
    if (!el) return
    el.scrollTo({ left: i * el.clientWidth, behavior: 'instant' as ScrollBehavior })
    setIdx(i)
  }

  return (
    <article className="group flex h-full flex-col">
      <Link href={p.href} className="tap flex flex-1 flex-col">
        <div
          className="relative aspect-[3/4] overflow-hidden rounded-xl bg-surface"
          onMouseEnter={() => setWarm(true)}
          onMouseLeave={() => show(0)}
        >
          <div
            ref={track}
            onScroll={(e) => setIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto [@media(hover:hover)]:overflow-hidden"
          >
            {imgs.map((src, i) => (
              <div key={src} className="relative h-full w-full shrink-0 snap-center">
                <SmartImage
                  src={src}
                  alt={i === 0 ? p.title : ''}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 270px"
                  quality={88}
                  className="object-cover"
                  priority={priority && i === 0}
                  loading={i === 0 ? undefined : warm ? 'eager' : 'lazy'}
                />
              </div>
            ))}
          </div>

          {imgs.length > 1 && (
            <>
              <div className="absolute inset-0 hidden [@media(hover:hover)]:flex">
                {imgs.map((src, i) => (
                  <span key={src} className="h-full flex-1" onMouseEnter={() => show(i)} />
                ))}
              </div>
              <div className="pointer-events-none absolute inset-x-2 bottom-2 hidden gap-1 group-hover:[@media(hover:hover)]:flex">
                {imgs.map((src, i) => (
                  <span key={src} className={`h-0.5 flex-1 rounded transition-colors ${i === idx ? 'bg-ink/50' : 'bg-ink/15'}`} />
                ))}
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center gap-1 [@media(hover:hover)]:hidden">
                {imgs.map((src, i) => (
                  <span key={src} className={`h-1.5 rounded-full bg-white shadow transition-all ${i === idx ? 'w-3.5 opacity-100' : 'w-1.5 opacity-60'}`} />
                ))}
              </div>
            </>
          )}
          {!p.inStock && (
            <span className="absolute left-2 top-2 rounded bg-white/90 px-1.5 py-0.5 text-2xs text-ink-2">{labels.outOfStock}</span>
          )}
        </div>

        <div className="flex flex-1 flex-col px-1 pt-2">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-sm font-semibold">
              {formatPrice(p.price)} {labels.sum}
            </span>
            {p.oldPrice && <span className="text-xs text-ink-2 line-through">{formatPrice(p.oldPrice)}</span>}
          </div>
          <h3 className="mt-1 line-clamp-2 text-xs text-ink">{p.title}</h3>
          {p.rating && p.reviewsCount > 0 ? (
            <div className="mt-1 flex items-center gap-1 text-xs text-ink-3">
              <StarIcon className="text-star" />
              {p.rating.toFixed(1)} ({p.reviewsCount} {labels.reviews})
            </div>
          ) : null}
        </div>
      </Link>
      <BuyLink
        href={`/go/${p.id}?from=card`}
        className="btn-buy btn-shine mx-1 mt-2 h-9 px-2 text-[13px]"
        shineDelay={(Number(p.id) % 9) * 0.45}
      >
        <CartIcon size={17} className="buy-icon shrink-0" />
        <span className="truncate">{labels.buy}</span>
      </BuyLink>
    </article>
  )
}
