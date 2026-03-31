'use client'

import React, { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

type AnimationType = 'fadeIn' | 'slideUp' | 'slideLeft' | 'slideRight' | 'scaleUp'

interface GsapScrollTriggerProps {
  animation?: AnimationType
  duration?: number
  start?: string
  scrub?: boolean
  markers?: boolean
  children?: React.ReactNode
}

function getFromVars(animation: AnimationType): Record<string, number> {
  switch (animation) {
    case 'fadeIn':    return { opacity: 0 }
    case 'slideUp':   return { opacity: 0, y: 60 }
    case 'slideLeft': return { opacity: 0, x: -60 }
    case 'slideRight':return { opacity: 0, x: 60 }
    case 'scaleUp':   return { opacity: 0, scale: 0.8 }
  }
}

export default function GsapScrollTrigger({
  animation = 'fadeIn',
  duration = 0.8,
  start = 'top 80%',
  scrub = false,
  markers = false,
  children,
}: GsapScrollTriggerProps): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        getFromVars(animation),
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          duration,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: ref.current,
            start,
            scrub: scrub ? true : false,
            markers,
          },
        },
      )
    }, ref)
    return () => ctx.revert()
  }, [animation, duration, start, scrub, markers])

  return (
    <div ref={ref} style={{ opacity: 0 }}>
      {children}
    </div>
  )
}
