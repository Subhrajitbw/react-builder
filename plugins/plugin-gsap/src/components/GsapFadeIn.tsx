'use client'

import React, { useRef, useEffect } from 'react'
import { gsap } from 'gsap'

interface GsapFadeInProps {
  duration?: number
  delay?: number
  ease?: string
  fromOpacity?: number
  children?: React.ReactNode
}

export default function GsapFadeIn({
  duration = 0.6,
  delay = 0,
  ease = 'power2.out',
  fromOpacity = 0,
  children,
}: GsapFadeInProps): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { opacity: fromOpacity },
        { opacity: 1, duration, delay, ease },
      )
    }, ref)
    return () => ctx.revert()
  }, [duration, delay, ease, fromOpacity])

  return (
    <div ref={ref} style={{ opacity: fromOpacity }}>
      {children}
    </div>
  )
}
