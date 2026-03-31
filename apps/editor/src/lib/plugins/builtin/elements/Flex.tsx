import React from 'react'

interface FlexProps {
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse'
  align?: string
  justify?: string
  wrap?: boolean
  gap?: number
  style?: React.CSSProperties
  className?: string
  children?: React.ReactNode
}
export default function Flex({
  direction = 'row', align = 'stretch', justify = 'flex-start',
  wrap = false, gap = 16, style, className, children,
}: FlexProps): React.ReactElement {
  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: direction,
        alignItems: align,
        justifyContent: justify,
        flexWrap: wrap ? 'wrap' : 'nowrap',
        gap,
        ...style,
      }}
    >
      {children}
    </div>
  )
}
