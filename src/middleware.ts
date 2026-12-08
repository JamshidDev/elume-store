import { NextResponse, type NextRequest } from 'next/server'

// Birinchi tashrif manbasini (Google, Yandex, UTM...) cookie'da saqlaydi — Telegram xabarida ko'rinadi.
export function middleware(req: NextRequest) {
  const res = NextResponse.next()
  if (req.cookies.get('elm_src')) return res

  const u = req.nextUrl
  const utm = u.searchParams.get('utm_source')
  let source = 'direct'
  if (utm) {
    source = ['utm', utm, u.searchParams.get('utm_medium'), u.searchParams.get('utm_campaign')].filter(Boolean).join(' / ')
  } else {
    try {
      const host = new URL(req.headers.get('referer') || '').hostname
      if (host && host !== u.hostname) source = host
    } catch {}
  }
  const opts = { maxAge: 60 * 60 * 24 * 30, sameSite: 'lax' as const, path: '/', httpOnly: true }
  res.cookies.set('elm_src', encodeURIComponent(source.slice(0, 120)), opts)
  res.cookies.set('elm_land', encodeURIComponent(u.pathname.slice(0, 120)), opts)
  return res
}

export const config = {
  matcher: ['/(uz|ru)/:path*'],
}
