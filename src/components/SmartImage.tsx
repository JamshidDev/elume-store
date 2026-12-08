'use client'

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

// Yuklanguncha skeleton (yoki spinner), keyin rasm yumshoq paydo bo'ladi.
export function SmartImage({ className = '', spinner = false, onLoad, ...props }: ImageProps & { spinner?: boolean }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <>
      {!loaded &&
        (spinner ? (
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-line border-t-brand" />
          </span>
        ) : (
          <span className="skeleton absolute inset-0" aria-hidden="true" />
        ))}
      <Image
        {...props}
        onLoad={(e) => {
          setLoaded(true)
          onLoad?.(e)
        }}
        className={`${className} transition-[opacity,transform] duration-300 ease-out ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </>
  )
}
