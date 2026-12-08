'use client'

import { useState } from 'react'

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { shineDelay?: number }

// Xarid havolasi: bosilgan joydan to'lqin (ripple) + Android'da yengil tebranish.
export function BuyLink({ children, className = '', shineDelay, style, onPointerDown, ...rest }: Props) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; size: number }[]>([])

  const down = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const size = Math.max(r.width, r.height) * 2.2
    const id = Date.now()
    setRipples((list) => [...list, { id, x: e.clientX - r.left, y: e.clientY - r.top, size }])
    setTimeout(() => setRipples((list) => list.filter((x) => x.id !== id)), 650)
    onPointerDown?.(e)
  }

  return (
    <a
      {...rest}
      rel="nofollow"
      onPointerDown={down}
      onClick={(e) => {
        navigator.vibrate?.(12)
        rest.onClick?.(e)
      }}
      className={className}
      style={{ ...style, ...(shineDelay !== undefined ? ({ '--shine-delay': `${shineDelay}s` } as React.CSSProperties) : {}) }}
    >
      {children}
      {ripples.map((r) => (
        <span key={r.id} className="ripple" style={{ left: r.x, top: r.y, width: r.size, height: r.size }} />
      ))}
    </a>
  )
}
