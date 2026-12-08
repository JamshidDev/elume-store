import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container py-24 text-center">
      <p className="gold-text font-serif text-6xl font-semibold">404</p>
      <p className="mt-3 text-ink-2">Sahifa topilmadi · Страница не найдена</p>
      <Link href="/uz/katalog" className="btn-primary mt-6 h-11 px-6 text-sm">
        Katalog
      </Link>
    </div>
  )
}
