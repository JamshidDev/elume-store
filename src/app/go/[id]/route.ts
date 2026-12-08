import { NextResponse, type NextRequest } from 'next/server'
import { getProductById, productPath } from '@/lib/catalog'
import { SITE_URL, uzumProductUrl } from '@/lib/i18n'
import { formatClick, sendTelegram } from '@/lib/telegram'
import type { Lang } from '@/lib/types'

export const dynamic = 'force-dynamic'

const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|telegrambot|whatsapp|curl|wget|python|headless/i
const recent = new Map<string, number>()
const DEDUPE_MS = 10 * 60 * 1000

function isDuplicate(key: string) {
  const now = Date.now()
  if (recent.size > 1000) recent.forEach((t, k) => now - t > DEDUPE_MS && recent.delete(k))
  const seen = recent.get(key)
  recent.set(key, now)
  return seen !== undefined && now - seen < DEDUPE_MS
}

function device(ua: string) {
  const os = /iphone|ipad/i.test(ua) ? 'iOS' : /android/i.test(ua) ? 'Android' : /windows/i.test(ua) ? 'Windows' : /mac os/i.test(ua) ? 'macOS' : 'Boshqa'
  return `${/mobi|iphone|android/i.test(ua) ? 'Mobil' : 'Kompyuter'} · ${os}`
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const p = getProductById(params.id)
  if (!p) return NextResponse.redirect(SITE_URL, 302)

  const url = req.nextUrl
  const sku = url.searchParams.get('sku') || undefined
  const variant = p.variants.find((v) => v.sku === sku)
  const refPath = (() => {
    try {
      return new URL(req.headers.get('referer') || '').pathname
    } catch {
      return ''
    }
  })()
  const lang: Lang = refPath.startsWith('/ru') ? 'ru' : 'uz'
  const target = uzumProductUrl(p.uzumSlug, p.id, lang, variant?.sku)

  const ua = req.headers.get('user-agent') || ''
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim()
  if (!BOT_UA.test(ua) && !isDuplicate(`${ip}:${p.id}:${sku || ''}`)) {
    const city = req.headers.get('x-vercel-ip-city') || req.headers.get('cf-ipcity') || undefined
    await sendTelegram(
      formatClick({
        title: p.title.uz,
        variant: variant?.label.uz,
        price: variant?.price ?? p.price,
        pageUrl: `${SITE_URL}/${lang}/mahsulot/${productPath(p)}`,
        uzumUrl: target,
        from: `${url.searchParams.get('from') || '—'} · ${refPath || '—'}`,
        source: decodeURIComponent(req.cookies.get('elm_src')?.value || 'direct'),
        landing: decodeURIComponent(req.cookies.get('elm_land')?.value || '—'),
        device: device(ua),
        city: city ? decodeURIComponent(city) : undefined,
      }),
    )
  }

  const res = NextResponse.redirect(target, 302)
  res.headers.set('Cache-Control', 'no-store')
  res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return res
}
