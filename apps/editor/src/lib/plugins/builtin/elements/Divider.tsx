import React from 'react'

interface DividerProps {
  orientation?: 'horizontal' | 'vertical'
  color?: string
  style?: React.CSSProperties
  className?: string
}
export default function Divider({ orientation = 'horizontal', color = '#e5e7eb', style, className }: DividerProps): React.ReactElement {
  const isHorizontal = orientation === 'horizontal'
  return (
    <hr
      className={className}
      style={{
        border: 'none',
        borderTop: isHorizontal ? `1px solid ${color}` : 'none',
        borderLeft: !isHorizontal ? `1px solid ${color}` : 'none',
        width: isHorizontal ? '100%' : '1px',
        height: isHorizontal ? 'auto' : '100%',
        margin: 0,
        ...style,
      }}
    />
  )
}
