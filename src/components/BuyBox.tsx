'use client'

import Image from 'next/image'
import { useState } from 'react'
import { ArrowRight, CartIcon, CheckIcon, ShieldIcon, StarIcon, TruckIcon } from './Icons'
import { BuyLink } from './BuyLink'
import { GALLERY_EVENT } from './Gallery'
import { formatPrice, type Dict } from '@/lib/i18n'
import type { Lang, Variant } from '@/lib/types'

type Props = {
  id: string
  lang: Lang
  title: string
  price: number
  oldPrice: number | null
  defaultSku: string | null
  rating: number | null
  reviewsCount: number
  orders: string | null
  inStock: boolean
  variants: Variant[]
  d: Pick<Dict, 'sum' | 'reviews' | 'orders' | 'buyOnUzum' | 'variants' | 'inStock' | 'outOfStock' | 'safeBuy' | 'delivery' | 'original' | 'safeBuyCta' | 'buyNote' | 'payUzum' | 'trustTitle'>
}

export function BuyBox(props: Props) {
  const { id, lang, title, rating, reviewsCount, orders, variants, d } = props
  const hasChoice = variants.length > 1
  const [sel, setSel] = useState<Variant | null>(variants.find((v) => v.sku === props.defaultSku) || variants.find((v) => v.inStock) || variants[0] || null)

  const price = sel?.price ?? props.price
  const inStock = sel ? sel.inStock : props.inStock
  const href = `/go/${id}?from=product${sel?.sku ? `&sku=${sel.sku}` : ''}`

  const pick = (v: Variant) => {
    setSel(v)
    if (v.image) window.dispatchEvent(new CustomEvent(GALLERY_EVENT, { detail: v.image }))
  }

  const priceBlock = (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span key={price} className="animate-fade-in text-[28px] font-bold leading-9">
        {formatPrice(price)} {d.sum}
      </span>
      {props.oldPrice && props.oldPrice > price && (!sel || sel.sku === props.defaultSku) && (
        <span className="text-sm text-ink-2 line-through">{formatPrice(props.oldPrice)}</span>
      )}
    </div>
  )

  return (
    <>
      <h1 className="text-lg font-medium leading-6 md:text-xl">{title}</h1>

      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-2">
        {rating && reviewsCount > 0 && (
          <span className="flex items-center gap-1">
            <StarIcon size={14} className="text-star" />
            <b className="font-medium text-ink">{rating.toFixed(1)}</b> ({reviewsCount} {d.reviews})
          </span>
        )}
        {orders && (
          <span>
            · {orders} {d.orders}
          </span>
        )}
        <span className="flex items-center gap-1 rounded bg-gold-soft px-1.5 py-0.5 text-2xs font-medium text-gold-dark">
          <CheckIcon size={12} /> {d.original}
        </span>
      </div>

      <div className="mt-4 md:hidden">{priceBlock}</div>

      {hasChoice && (
        <div className="mt-5">
          <p className="mb-2 text-sm text-ink-2">
            {d.variants}: <span className="font-medium text-ink">{sel?.label[lang]}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.sku}
                onClick={() => pick(v)}
                title={v.label[lang]}
                className={`tap relative overflow-hidden rounded-lg border-2 transition ${sel?.sku === v.sku ? 'border-ink' : 'border-line hover:border-ink-3'} ${v.inStock ? '' : 'opacity-40'}`}
              >
                {v.image ? (
                  <Image src={v.image} alt={v.label[lang]} width={56} height={75} className="h-[75px] w-14 object-cover" />
                ) : (
                  <span className="block px-3 py-2 text-sm">{v.label[lang] || v.sku}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Desktop xarid bloki */}
      <div className="mt-6 hidden rounded-2xl border border-line p-5 md:block">
        {priceBlock}
        <BuyLink
          href={href}
          className={`btn-buy btn-shine btn-glow mt-4 h-16 w-full flex-col gap-0 rounded-xl ${inStock ? '' : 'pointer-events-none opacity-50'}`}
        >
          <span className="flex items-center gap-2 text-[17px]">
            <CartIcon size={22} className="buy-icon" />
            {inStock ? d.buyOnUzum : d.outOfStock}
            <ArrowRight size={18} className="buy-arrow" />
          </span>
          <span className="text-xs font-normal text-white/85">{d.buyNote}</span>
        </BuyLink>
        <TrustBox d={d} />
      </div>

      <div className="mt-5 md:hidden">
        <TrustBox d={d} />
      </div>

      {/* Mobil pastki panel */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-40 animate-bar-in border-t border-line/70 bg-white shadow-bar md:hidden">
        <div className="flex items-center gap-3 px-3 py-2.5">
          <div className="min-w-0">
            <p key={price} className="animate-fade-in text-base font-bold leading-5">
              {formatPrice(price)} {d.sum}
            </p>
            <p className={`text-2xs ${inStock ? 'text-brand' : 'text-ink-3'}`}>{inStock ? d.inStock : d.outOfStock}</p>
          </div>
          <BuyLink
            href={href}
            className={`btn-buy btn-shine btn-glow h-[52px] flex-1 flex-col gap-0 rounded-xl ${inStock ? '' : 'pointer-events-none opacity-50'}`}
          >
            <span className="flex items-center gap-1.5 text-[15px]">
              <CartIcon size={19} className="buy-icon" />
              {d.buyOnUzum}
              <ArrowRight size={16} className="buy-arrow" />
            </span>
            <span className="flex items-center gap-1 text-[10px] font-normal text-white/85">
              <ShieldIcon size={11} /> {d.safeBuyCta}
            </span>
          </BuyLink>
        </div>
      </div>
    </>
  )
}

function TrustBox({ d }: { d: Props['d'] }) {
  return (
    <div className="mt-4 rounded-xl bg-brand-soft p-3.5">
      <p className="flex items-center gap-2 text-sm font-semibold text-brand">
        <ShieldIcon size={18} /> {d.safeBuyCta}
      </p>
      <ul className="mt-2 space-y-1.5 pl-[26px] text-[13px] text-ink-2">
        <li className="flex items-start gap-1.5">
          <CheckIcon size={14} className="mt-0.5 shrink-0 text-brand" /> {d.payUzum}
        </li>
        <li className="flex items-start gap-1.5">
          <TruckIcon size={14} className="mt-0.5 shrink-0 text-brand" /> {d.delivery}
        </li>
      </ul>
    </div>
  )
}
