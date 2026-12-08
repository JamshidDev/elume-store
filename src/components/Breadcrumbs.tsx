import Link from 'next/link'
import { ChevronRight } from './Icons'
import { JsonLd } from './JsonLd'
import { breadcrumbJsonLd } from '@/lib/seo'

export function Breadcrumbs({ items }: { items: { name: string; url: string }[] }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <nav aria-label="breadcrumb" className="no-scrollbar overflow-x-auto py-3 text-xs text-ink-2">
        <ol className="flex items-center gap-1 whitespace-nowrap">
          {items.map((it, i) => (
            <li key={it.url} className="flex items-center gap-1">
              {i > 0 && <ChevronRight size={12} />}
              {i < items.length - 1 ? (
                <Link href={it.url} className="hover:text-ink">
                  {it.name}
                </Link>
              ) : (
                <span className="max-w-[60vw] truncate text-ink-3">{it.name}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
