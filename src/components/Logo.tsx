import Image from 'next/image'
import Link from 'next/link'
import type { Lang } from '@/lib/types'

export function Logo({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  return (
    <Link href={`/${lang}`} className="flex shrink-0 items-center gap-2" aria-label="Elume">
      <Image
        src="/images/brand/logo.webp"
        alt="Elume logo"
        width={compact ? 32 : 36}
        height={compact ? 32 : 36}
        className="rounded-lg"
        priority
      />
      <span className="font-serif text-[22px] font-semibold leading-none tracking-[0.12em] text-brand-deep">ELUME</span>
    </Link>
  )
}
