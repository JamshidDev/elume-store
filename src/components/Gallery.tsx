'use client'

import { SmartImage } from './SmartImage'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, XIcon } from './Icons'
import type { ProductImage } from '@/lib/types'

export const GALLERY_EVENT = 'elume:gallery'

function useTrack(count: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [idx, setIdx] = useState(0)
  const go = useCallback(
    (i: number, smooth = true) => {
      const el = ref.current
      if (!el) return
      const n = Math.max(0, Math.min(count - 1, i))
      el.scrollTo({ left: n * el.clientWidth, behavior: smooth ? 'smooth' : ('instant' as ScrollBehavior) })
      setIdx(n)
    },
    [count],
  )
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => setIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
  return { ref, idx, go, onScroll }
}

export function Gallery({ images, alt }: { images: ProductImage[]; alt: string }) {
  const main = useTrack(images.length)
  const [viewer, setViewer] = useState<number | null>(null)

  // Variant tanlanganda uning rasmiga o'tadi.
  useEffect(() => {
    const onPick = (e: Event) => {
      const i = images.findIndex((im) => im.src === (e as CustomEvent<string>).detail)
      if (i >= 0) main.go(i)
    }
    window.addEventListener(GALLERY_EVENT, onPick)
    return () => window.removeEventListener(GALLERY_EVENT, onPick)
  }, [images, main])

  if (!images.length) return <div className="aspect-[3/4] rounded-xl bg-surface" />

  return (
    <div className="flex gap-3 md:sticky md:top-36">
      <div className="no-scrollbar hidden max-h-[640px] w-[68px] shrink-0 flex-col gap-2 overflow-y-auto md:flex">
        {images.map((im, i) => (
          <button
            key={im.src}
            onMouseEnter={() => main.go(i, false)}
            onClick={() => main.go(i, false)}
            aria-label={`${i + 1}`}
            className={`relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${i === main.idx ? 'border-ink' : 'border-transparent hover:border-line'}`}
          >
            <SmartImage src={im.src} alt="" fill sizes="68px" quality={80} className="object-cover" />
          </button>
        ))}
      </div>

      <div className="group relative -mx-3 flex-1 md:mx-0">
        <div ref={main.ref} onScroll={main.onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto bg-surface md:rounded-xl">
          {images.map((im, i) => (
            <button
              key={im.src}
              onClick={() => setViewer(i)}
              aria-label={`${alt} — ${i + 1}`}
              className="relative aspect-[3/4] w-full shrink-0 cursor-zoom-in snap-center"
            >
              <SmartImage
                src={im.src}
                alt={i === 0 ? alt : `${alt} — ${i + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 560px"
                quality={90}
                className="object-cover"
                priority={i === 0}
              />
            </button>
          ))}
        </div>

        {images.length > 1 && (
          <>
            <ArrowBtn dir="left" onClick={() => main.go(main.idx - 1)} hidden={main.idx === 0} />
            <ArrowBtn dir="right" onClick={() => main.go(main.idx + 1)} hidden={main.idx === images.length - 1} />
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur md:hidden">
              {main.idx + 1} / {images.length}
            </span>
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5 md:hidden">
              {images.slice(0, 10).map((im, i) => (
                <span key={im.src} className={`h-1.5 rounded-full bg-white shadow transition-all ${i === main.idx ? 'w-4' : 'w-1.5 opacity-60'}`} />
              ))}
            </div>
          </>
        )}
      </div>

      {viewer !== null && <Viewer images={images} alt={alt} start={viewer} onClose={(i) => (setViewer(null), main.go(i, false))} />}
    </div>
  )
}

function ArrowBtn({ dir, onClick, hidden }: { dir: 'left' | 'right'; onClick: () => void; hidden: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label={dir}
      className={`tap absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink shadow-card transition-opacity md:flex ${dir === 'left' ? 'left-3' : 'right-3'} ${hidden ? 'pointer-events-none opacity-0' : 'opacity-0 group-hover:opacity-100'}`}
    >
      {dir === 'left' ? <ChevronLeft size={22} /> : <ChevronRight size={22} />}
    </button>
  )
}

// To'liq ekranli ko'rish: surish, strelkalar, klaviatura, bosib kattalashtirish.
function Viewer({ images, alt, start, onClose }: { images: ProductImage[]; alt: string; start: number; onClose: (i: number) => void }) {
  const t = useTrack(images.length)
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  const thumbs = useRef<HTMLDivElement>(null)

  useEffect(() => {
    t.go(start, false)
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    setZoom(null)
    thumbs.current?.children[t.idx]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [t.idx])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose(t.idx)
      if (e.key === 'ArrowRight') t.go(t.idx + 1)
      if (e.key === 'ArrowLeft') t.go(t.idx - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [t, onClose])

  const pos = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
  }

  return (
    <div className="fixed inset-0 z-[90] flex animate-fade-in flex-col bg-white" role="dialog" aria-modal="true" aria-label={alt}>
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-sm font-medium text-ink-2">
          {t.idx + 1} / {images.length}
        </span>
        <button onClick={() => onClose(t.idx)} aria-label="close" className="tap -mr-2 flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface">
          <XIcon size={24} />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <div ref={t.ref} onScroll={t.onScroll} className={`no-scrollbar flex h-full snap-x snap-mandatory ${zoom ? 'overflow-hidden' : 'overflow-x-auto'}`}>
          {images.map((im, i) => (
            <div
              key={im.src}
              className={`relative h-full w-full shrink-0 snap-center overflow-hidden ${zoom && i === t.idx ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
              onClick={(e) => setZoom(zoom ? null : pos(e))}
              onMouseMove={(e) => zoom && i === t.idx && setZoom(pos(e))}
            >
              <SmartImage
                src={im.src}
                alt={`${alt} — ${i + 1}`}
                fill
                sizes="(max-width: 768px) 200vw, 100vw"
                quality={95}
                spinner
                className="object-contain transition-transform duration-200 ease-out"
                style={zoom && i === t.idx ? { transform: 'scale(2.2)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
                priority={i === start}
              />
            </div>
          ))}
        </div>
        {images.length > 1 && !zoom && (
          <>
            <button
              onClick={() => t.go(t.idx - 1)}
              aria-label="prev"
              className="tap absolute left-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-card md:flex"
            >
              <ChevronLeft size={26} />
            </button>
            <button
              onClick={() => t.go(t.idx + 1)}
              aria-label="next"
              className="tap absolute right-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-card md:flex"
            >
              <ChevronRight size={26} />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div ref={thumbs} className="no-scrollbar pb-safe flex justify-start gap-2 overflow-x-auto px-4 py-3 md:justify-center">
          {images.map((im, i) => (
            <button
              key={im.src}
              onClick={() => t.go(i)}
              aria-label={`${i + 1}`}
              className={`relative aspect-[3/4] w-12 shrink-0 overflow-hidden rounded-md border-2 transition-colors md:w-14 ${i === t.idx ? 'border-ink' : 'border-transparent opacity-70'}`}
            >
              <SmartImage src={im.src} alt="" fill sizes="56px" quality={75} className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
