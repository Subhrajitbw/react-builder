'use client'

import React, { useRef, useEffect } from 'react'
import { gsap } from 'gsap'

type AnimationType = 'fadeIn' | 'slideUp' | 'slideLeft' | 'scaleUp'

interface GsapStaggerProps {
  staggerAmount?: number
  duration?: number
  animation?: AnimationType
  ease?: string
  children?: React.ReactNode
}

function getFromVars(animation: AnimationType): Record<string, number> {
  switch (animation) {
    case 'fadeIn':    return { opacity: 0 }
    case 'slideUp':   return { opacity: 0, y: 40 }
    case 'slideLeft': return { opacity: 0, x: -40 }
    case 'scaleUp':   return { opacity: 0, scale: 0.85 }
  }
}

export default function GsapStagger({
  staggerAmount = 0.1,
  duration = 0.5,
  animation = 'fadeIn',
  ease = 'power2.out',
  children,
}: GsapStaggerProps): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const ctx = gsap.context(() => {
      // Target only the direct children of the wrapper
      const targets = Array.from(ref.current!.children)
      if (targets.length === 0) return

      gsap.fromTo(
        targets,
        getFromVars(animation),
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          duration,
          ease,
          stagger: staggerAmount,
        },
      )
    }, ref)
    return () => ctx.revert()
  }, [staggerAmount, duration, animation, ease])

  return (
    <div ref={ref}>
      {children}
    </div>
  )
}
