import React from 'react'

interface GridProps { columns?: number; gap?: number; style?: React.CSSProperties; className?: string; children?: React.ReactNode }
export default function Grid({ columns = 3, gap = 16, style, className, children }: GridProps): React.ReactElement {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gap,
        ...style,
      }}
      className={className}
    >
      {children}
    </div>
  )
}
