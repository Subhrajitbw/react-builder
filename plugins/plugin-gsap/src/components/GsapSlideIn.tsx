'use client'

import React, { useRef, useEffect } from 'react'
import { gsap } from 'gsap'

type Direction = 'left' | 'right' | 'up' | 'down'

interface GsapSlideInProps {
  direction?: Direction
  distance?: number
  duration?: number
  delay?: number
  ease?: string
  children?: React.ReactNode
}

function getFromVars(direction: Direction, distance: number): Record<string, number> {
  switch (direction) {
    case 'left':  return { x: -distance, opacity: 0 }
    case 'right': return { x:  distance, opacity: 0 }
    case 'up':    return { y: -distance, opacity: 0 }
    case 'down':  return { y:  distance, opacity: 0 }
  }
}

export default function GsapSlideIn({
  direction = 'left',
  distance = 60,
  duration = 0.7,
  delay = 0,
  ease = 'power3.out',
  children,
}: GsapSlideInProps): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        getFromVars(direction, distance),
        { x: 0, y: 0, opacity: 1, duration, delay, ease },
      )
    }, ref)
    return () => ctx.revert()
  }, [direction, distance, duration, delay, ease])

  return (
    <div ref={ref} style={{ opacity: 0 }}>
      {children}
    </div>
  )
}
