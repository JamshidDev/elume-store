'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, useState } from 'react'

export const NAV_START = 'elume:nav-start'
export const startNav = () => window.dispatchEvent(new Event(NAV_START))

function Bar() {
  const pathname = usePathname()
  const search = useSearchParams().toString()
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle')
  const [width, setWidth] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval>>()

  useEffect(() => {
    const start = () => {
      clearInterval(timer.current)
      setState('loading')
      setWidth(0.15)
      // Asta-sekin 90% gacha to'ladi, tugashini kutadi.
      timer.current = setInterval(() => setWidth((w) => (w < 0.9 ? w + (0.9 - w) * 0.12 : w)), 160)
    }
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as HTMLElement).closest('a')
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin || url.pathname.startsWith('/go/')) return
      if (url.pathname === location.pathname && url.search === location.search) return
      start()
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener(NAV_START, start)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener(NAV_START, start)
    }
  }, [])

  useEffect(() => {
    if (state !== 'loading') return
    clearInterval(timer.current)
    setWidth(1)
    setState('done')
    const t = setTimeout(() => {
      setState('idle')
      setWidth(0)
    }, 350)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search])

  if (state === 'idle') return null
  return <div className="nav-progress" style={{ transform: `scaleX(${width})`, opacity: state === 'done' ? 0 : 1 }} />
}

export function NavProgress() {
  return (
    <Suspense>
      <Bar />
    </Suspense>
  )
}
